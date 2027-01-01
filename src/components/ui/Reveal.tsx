import { tr } from '@/i18n';
import { motion, useReducedMotion } from 'framer-motion';
import type { CSSProperties, ReactNode } from 'react';

export function Reveal({
  children,
  delay = 0,
  className,
  style,
  as = 'div',
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  style?: CSSProperties;
  as?: 'div' | 'li' | 'section' | 'article';
}) {
  const reduce = useReducedMotion();
  const Comp = motion[as];
  return (
    <Comp
      className={className}
      style={style}
      initial={reduce ? false : { opacity: 1, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px 0px 0px' }}
      transition={{ duration: 0.35, delay, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {tr(children)}
    </Comp>
  );
}
