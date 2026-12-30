/*
# Portfolio: contact messages and request rate limiting

1. Purpose
   - Stores messages sent through the portfolio contact form so Florian can read them.
   - Tracks request counts per anonymised visitor so the AI assistant and contact form
     cannot be abused (spam, uncontrolled AI costs).

2. New Tables
   - `contact_messages`
     - `id` (uuid, primary key)
     - `name` (text, 2–120 chars)
     - `email` (text, 5–200 chars)
     - `company` (text, optional, up to 160 chars)
     - `subject` (text, one of a fixed list)
     - `message` (text, 10–4000 chars)
     - `consent` (boolean, must be true: visitor agreed to be contacted back)
     - `created_at` (timestamptz)
   - `request_rate_limits`
     - `bucket` (text) — feature name, e.g. 'assistant' or 'contact'
     - `visitor_hash` (text) — SHA-256 of the visitor IP + server salt, never the raw IP
     - `window_start` (timestamptz) — start of the counting hour
     - `hits` (integer)
     - primary key (bucket, visitor_hash, window_start)

3. Security
   - RLS enabled on both tables with NO policies for anon/authenticated: the browser
     cannot read or write them directly. Only server-side functions (service_role) can.
   - Grants are limited to service_role.
   - `hit_rate_limit` function is SECURITY DEFINER-free (runs as caller) and only
     executable by service_role.

4. Important notes
   1. Job descriptions pasted by visitors are NEVER stored: the compatibility analysis runs in the browser.
   2. Assistant questions are not stored; only an anonymous counter is kept for one day.
*/

CREATE TABLE IF NOT EXISTS contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 2 AND 120),
  email text NOT NULL CHECK (char_length(email) BETWEEN 5 AND 200 AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  company text CHECK (company IS NULL OR char_length(company) <= 160),
  subject text NOT NULL CHECK (subject IN ('opportunite', 'mission', 'projet', 'autre')),
  message text NOT NULL CHECK (char_length(message) BETWEEN 10 AND 4000),
  consent boolean NOT NULL CHECK (consent = true),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS contact_messages_created_at_idx ON contact_messages (created_at DESC);

ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON contact_messages FROM anon, authenticated;
GRANT SELECT, INSERT ON contact_messages TO service_role;

CREATE TABLE IF NOT EXISTS request_rate_limits (
  bucket text NOT NULL,
  visitor_hash text NOT NULL,
  window_start timestamptz NOT NULL,
  hits integer NOT NULL DEFAULT 0,
  PRIMARY KEY (bucket, visitor_hash, window_start)
);

CREATE INDEX IF NOT EXISTS request_rate_limits_window_idx ON request_rate_limits (window_start);

ALTER TABLE request_rate_limits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON request_rate_limits FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON request_rate_limits TO service_role;

CREATE OR REPLACE FUNCTION hit_rate_limit(p_bucket text, p_visitor text, p_limit integer, p_global_limit integer)
RETURNS boolean
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  v_window timestamptz := date_trunc('hour', now());
  v_hits integer;
  v_global integer;
BEGIN
  DELETE FROM request_rate_limits WHERE window_start < now() - interval '1 day';

  SELECT COALESCE(SUM(hits), 0) INTO v_global
  FROM request_rate_limits
  WHERE bucket = p_bucket AND window_start >= date_trunc('day', now());

  IF v_global >= p_global_limit THEN
    RETURN false;
  END IF;

  INSERT INTO request_rate_limits (bucket, visitor_hash, window_start, hits)
  VALUES (p_bucket, p_visitor, v_window, 1)
  ON CONFLICT (bucket, visitor_hash, window_start)
  DO UPDATE SET hits = request_rate_limits.hits + 1
  RETURNING hits INTO v_hits;

  RETURN v_hits <= p_limit;
END;
$$;

REVOKE EXECUTE ON FUNCTION hit_rate_limit(text, text, integer, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION hit_rate_limit(text, text, integer, integer) TO service_role;
