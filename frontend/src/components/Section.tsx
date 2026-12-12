import type { ReactNode } from 'react';
import SectionHeader from '@/components/SectionHeader';

/** Page section wrapper with an optional header and subtitle. */
export default function Section({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <section id={`section-${title.toLowerCase()}`} tabIndex={-1}>
      <div className='flex items-baseline justify-between'>
        <SectionHeader title={title} />
        <a
          href='#section-intro'
          className='py-2 text-xs text-gray-600 hover:text-main dark:text-gray-400 dark:hover:text-main'
        >
          ↑ Top
        </a>
      </div>
      {subtitle && (
        <p className='mb-6 text-sm text-gray-500 dark:text-gray-400'>
          {subtitle}
        </p>
      )}
      {children}
    </section>
  );
}
