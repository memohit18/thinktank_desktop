import { useEffect, useRef } from 'react';

const SELECTED = '[aria-current="page"], [aria-pressed="true"]';

/**
 * Scrolls a horizontal strip so that its selected item is centred, whenever
 * `selected` changes. Observing size also covers keep-alive pages, which are
 * hidden (zero width) until they are shown.
 */
export function useRevealSelected(selected: string) {
  const stripRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;
    const reveal = () => {
      const item = strip.querySelector<HTMLElement>(SELECTED);
      if (!item || strip.clientWidth === 0) return;
      const stripBox = strip.getBoundingClientRect();
      const box = item.getBoundingClientRect();
      strip.scrollLeft +=
        box.left + box.width / 2 - (stripBox.left + stripBox.width / 2);
    };
    reveal();
    const observer = new ResizeObserver(reveal);
    observer.observe(strip);
    return () => observer.disconnect();
  }, [selected]);

  return stripRef;
}
