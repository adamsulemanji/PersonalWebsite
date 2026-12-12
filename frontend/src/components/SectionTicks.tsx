'use client';

import { useEffect, useState } from 'react';

const sections = [
  'Intro',
  'Now',
  'About',
  'Experience',
  'Pictures',
  'Projects',
  'Writing',
  'Updates',
  'Books',
  'Movies',
  'Running',
];

const ids = sections.map((title) => `section-${title.toLowerCase()}`);

export default function SectionTicks() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const targets = ids.map((id) => document.getElementById(id));
    let starts: number[] = [];
    let bottom = 0;
    let marker = 0;

    // Cache layout measurements so scrolling only reads the scroll position.
    const track = () => {
      const y = window.scrollY;
      let index = starts.length - 1;
      if (y < bottom - 1) {
        while (index > 0 && starts[index] > y + marker) index--;
      }
      setActive(index);
    };
    const measure = () => {
      starts = targets.map((target) =>
        target ? target.getBoundingClientRect().top + window.scrollY : Infinity
      );
      bottom = document.documentElement.scrollHeight - window.innerHeight;
      marker = window.innerHeight * 0.3;
      track();
    };

    measure();
    const observer = new ResizeObserver(measure);
    targets.forEach((target) => {
      if (target) observer.observe(target);
    });
    observer.observe(document.body);
    window.addEventListener('scroll', track, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', track);
      window.removeEventListener('resize', measure);
    };
  }, []);

  return (
    <nav
      aria-label='On this page'
      className='fixed right-0 top-1/2 z-20 -translate-y-1/2 sm:right-2 md:right-5 [@media(max-height:280px)]:hidden'
    >
      {sections.map((title, index) => (
        <a
          key={title}
          href={`#${ids[index]}`}
          aria-label={title}
          aria-current={active === index ? 'location' : undefined}
          className='group flex h-6 w-6 items-center justify-end rounded-sm pr-1 sm:w-10'
        >
          <span
            aria-hidden
            className={`h-0.5 w-4 origin-right rounded-full transition-transform duration-200 motion-reduce:transition-none sm:w-8 ${active === index ? 'scale-x-100 bg-main' : 'scale-x-[0.35] bg-gray-400 group-hover:scale-x-[0.7] group-focus-visible:scale-x-[0.7] dark:bg-gray-500'}`}
          />
        </a>
      ))}
    </nav>
  );
}
