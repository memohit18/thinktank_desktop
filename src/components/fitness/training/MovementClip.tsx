'use client';

import { useEffect, useRef, useState } from 'react';
import {
  BACKDROP,
  frameOf,
  movementOf,
  type Movement,
} from '@/lib/fitness/movement';

/** Enough to look smooth, and half the work of every frame. */
const FRAME_MS = 1000 / 30;

/** The drawn movement of an exercise, in a loop. Nothing if there is none. */
export default function MovementClip({
  name,
  label,
  className = '',
}: {
  name: string;
  /** Leave it out where the name of the exercise is next to the picture. */
  label?: string;
  className?: string;
}) {
  const move = movementOf(name);
  return move ? (
    <span
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-movement={name}
      className={`block overflow-hidden ${className}`}
      style={{ backgroundColor: BACKDROP }}
    >
      <Loop key={name} move={move} />
    </span>
  ) : null;
}

function Loop({ move }: { move: Movement }) {
  const ref = useRef<SVGSVGElement>(null);
  const [first] = useState(() => ({ __html: move.draw(0).svg }));

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    let request = 0;
    let start: number | null = null;
    let last = -Infinity;
    const tick = (now: number) => {
      request = requestAnimationFrame(tick);
      start ??= now;
      if (now - last < FRAME_MS - 2) return;
      last = now;
      // Only our own drawing goes in here, never text from a server.
      svg.innerHTML = move.draw(((now - start) / 1000 / move.seconds) % 1).svg;
    };
    // Cards outside the screen stand still.
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(request);
      if (entry.isIntersecting) request = requestAnimationFrame(tick);
    });
    observer.observe(svg);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(request);
    };
  }, [move]);

  return (
    <svg
      ref={ref}
      viewBox={frameOf(move)}
      className="block size-full"
      dangerouslySetInnerHTML={first}
    />
  );
}
