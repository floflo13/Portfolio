import { tr } from '@/i18n';
import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost';

const base =
  'group/btn inline-flex min-h-[44px] items-center justify-center gap-2.5 rounded-lg px-5 text-sm font-medium transition-all duration-200 ease-out disabled:pointer-events-none disabled:opacity-50';

const variants: Record<Variant, string> = {
  primary: 'bg-mint-200 text-ink-900 hover:bg-mint-100',
  secondary: 'border border-ink-600 bg-ink-800/60 text-ink-50 hover:border-ink-400 hover:bg-ink-700',
  ghost: 'px-0 text-ink-200 hover:text-mint-200',
};

type Common = { children: ReactNode; variant?: Variant; className?: string };

export function ButtonLink({
  to,
  href,
  download,
  children,
  variant = 'primary',
  className = '',
  ...rest
}: Common & { to?: string; href?: string; download?: boolean | string; 'aria-label'?: string }) {
  const cls = `${base} ${variants[variant]} ${className}`;
  if (href) {
    const external = /^https?:/.test(href);
    return (
      <a
        href={href}
        className={cls}
        download={download}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        {...rest}
      >
        {tr(children)}
      </a>
    );
  }
  return (
    <Link to={to ?? '/'} className={cls} {...rest}>
      {tr(children)}
    </Link>
  );
}

export function Button({
  children,
  variant = 'primary',
  className = '',
  ...props
}: Common & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {tr(children)}
    </button>
  );
}
