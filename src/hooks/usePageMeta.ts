import { useEffect } from 'react';

const SUFFIX = 'Florian Guillot';

export function usePageMeta(title: string, description?: string) {
  useEffect(() => {
    document.title = title ? `${title} - ${SUFFIX}` : `${SUFFIX} - Business Intelligence · Applied AI · Digital Product`;
    if (description) document.querySelector('meta[name="description"]')?.setAttribute('content', description);
  }, [title, description]);
}
