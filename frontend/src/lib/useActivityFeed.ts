import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';

/** Fetch once near the viewport, with a bounded wait and an explicit retry. */
export function useActivityFeed<T>(url: string) {
  const placeholder = useRef<HTMLDivElement>(null);
  const visible = useInView(placeholder, { once: true, margin: '600px' });
  const [items, setItems] = useState<T[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(
    'loading'
  );

  useEffect(() => {
    if (!visible || status !== 'loading') return;
    const controller = new AbortController();
    let active = true;
    const timer = window.setTimeout(() => controller.abort(), 15000);

    async function load() {
      try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) throw new Error('Feed unavailable');
        const data: unknown = await response.json();
        if (!Array.isArray(data)) throw new Error('Unexpected feed response');
        if (active) {
          setItems(data);
          setStatus('ready');
        }
      } catch {
        if (active) setStatus('error');
      } finally {
        window.clearTimeout(timer);
      }
    }

    void load();
    return () => {
      active = false;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [visible, status, url]);

  return { placeholder, items, status, retry: () => setStatus('loading') };
}
