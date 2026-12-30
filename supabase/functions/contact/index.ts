import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const SUBJECTS = new Set(["opportunite", "mission", "projet", "autre"]);
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}

async function visitorHash(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("cf-connecting-ip") || "unknown";
  const salt = (Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "").slice(-16);
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${salt}:${ip}`));
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 200, headers: corsHeaders });

  try {
    if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return json({ error: "invalid_body" }, 400);

    // Honeypot: bots fill hidden fields; pretend success without storing.
    if (str(body.website)) return json({ ok: true });

    const name = str(body.name);
    const email = str(body.email);
    const company = str(body.company) || null;
    const subject = str(body.subject);
    const message = str(body.message);

    const invalid: string[] = [];
    if (name.length < 2 || name.length > 120) invalid.push("name");
    if (!EMAIL_RE.test(email) || email.length > 200) invalid.push("email");
    if (company && company.length > 160) invalid.push("company");
    if (!SUBJECTS.has(subject)) invalid.push("subject");
    if (message.length < 10 || message.length > 4000) invalid.push("message");
    if (body.consent !== true) invalid.push("consent");
    if (invalid.length) return json({ error: "invalid_fields", fields: invalid }, 400);

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: allowed, error: rlError } = await supabase.rpc("hit_rate_limit", {
      p_bucket: "contact",
      p_visitor: await visitorHash(req),
      p_limit: 5,
      p_global_limit: 150,
    });
    if (rlError) throw rlError;
    if (!allowed) return json({ error: "rate_limited" }, 429);

    const { error } = await supabase.from("contact_messages").insert({ name, email, company, subject, message, consent: true });
    if (error) throw error;

    return json({ ok: true });
  } catch (err) {
    console.error("contact", err instanceof Error ? err.message : err);
    return json({ error: "server_error" }, 500);
  }
});
