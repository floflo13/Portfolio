import { tr,useLanguage } from '@/i18n';
import { useEffect } from 'react';

const SUFFIX = 'Florian Guillot';

export function usePageMeta(title: string, description?: string) {
  const lang=useLanguage();
  useEffect(() => {
    document.title = title ? `${tr(title)} - ${SUFFIX}` : `${SUFFIX} - Business Intelligence · Applied AI · Digital Product`;
    if (description) document.querySelector('meta[name="description"]')?.setAttribute('content', tr(description));
  }, [title, description,lang]);
}
