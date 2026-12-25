'use client';

import { useEffect, useRef, useState } from 'react';

// Keep in page order (see HomePage): tracking walks these top to bottom.
const sections = [
  'Intro',
  'Now',
  'About',
  'Experience',
  'Pictures',
  'Updates',
  'Movies',
  'Running',
  'Books',
  'Writing',
  'Projects',
];

const ids = sections.map((title) => `section-${title.toLowerCase()}`);

// Measure position in tick spacings. Keep velocity when the destination
// changes mid-glide so fast scrolling doesn't restart an easing curve.
function createCursor(element: HTMLSpanElement) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let position = 0;
  let velocity = 0;
  let target = -1;
  let frame = 0;
  let lastTime = 0;

  const paint = () => {
    element.style.transform = `translate3d(0, ${position * 100}%, 0)`;
  };
  const settle = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    position = target;
    velocity = 0;
    paint();
  };
  const advance = (time: number) => {
    const dt = Math.max(0, time - lastTime) / 1000;
    lastTime = time;
    // Exact critically damped spring step, independent of refresh rate.
    const rate = 18;
    const offset = position - target;
    const slope = velocity + rate * offset;
    const decay = Math.exp(-rate * dt);
    position = target + (offset + slope * dt) * decay;
    velocity = (velocity - rate * slope * dt) * decay;
    if (Math.abs(position - target) < 0.002 && Math.abs(velocity) < 0.04) {
      settle();
      return;
    }
    paint();
    frame = requestAnimationFrame(advance);
  };

  reduced.addEventListener('change', settle);
  return {
    move(index: number) {
      if (target === index) return;
      const initial = target === -1;
      target = index;
      if (initial || reduced.matches) return settle();
      if (!frame) {
        lastTime = performance.now();
        frame = requestAnimationFrame(advance);
      }
    },
    dispose() {
      cancelAnimationFrame(frame);
      reduced.removeEventListener('change', settle);
    },
  };
}

export default function SectionTicks() {
  const [active, setActive] = useState(0);
  const cursorRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!cursorRef.current) return;
    const cursor = createCursor(cursorRef.current);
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
      cursor.move(index);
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
      cursor.dispose();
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
          className='section-tick relative flex h-6 w-6 items-center justify-end rounded-sm pr-1 sm:w-10'
        >
          <span
            aria-hidden
            className='tick-label pointer-events-none absolute right-full mr-2 whitespace-nowrap rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground shadow-sm'
          >
            {title}
          </span>
          <span
            aria-hidden
            className='tick-mark h-0.5 w-4 origin-right rounded-full bg-gray-400 dark:bg-gray-500 sm:w-8'
          />
        </a>
      ))}
      {/* Move a single accent between ticks as the reader crosses sections. */}
      <span
        ref={cursorRef}
        aria-hidden
        className='pointer-events-none absolute right-1 top-0 flex h-6 w-4 items-center sm:w-8'
      >
        <span className='h-0.5 w-full rounded-full bg-main' />
      </span>
    </nav>
  );
}
