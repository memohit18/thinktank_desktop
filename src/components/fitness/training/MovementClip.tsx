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
/** More pixels than this cost a phone a lot and show little more. */
const MOST_PIXELS = 720;
/** The first picture also prepares the 3D view: that says nothing about the next. */
const MOST_COST_MS = 100;
/** How long the last picture of every moving card took, in milliseconds. */
const costs = new Map<HTMLCanvasElement, number>();
/** On a slow connection the simple drawing fills in after this. */
const PATIENCE_MS = 2500;

/** The movement of an exercise, in a loop. Nothing if there is none. */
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
      <Clip key={name} name={name} move={move} />
    </span>
  ) : null;
}

/** The 3D man. The drawing stands in for him where he cannot be shown. */
function Clip({ name, move }: { name: string; move: Movement }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<'loading' | 'slow' | 'shown' | 'failed'>(
    'loading',
  );

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let isGone = false;
    let stop = () => {};
    const patience = setTimeout(
      () => setState((now) => (now === 'loading' ? 'slow' : now)),
      PATIENCE_MS,
    );
    const fail = () => {
      stop();
      if (!isGone) setState('failed');
    };

    import('@/lib/fitness/man3d')
      .then(async ({ getStage, move3dOf }) => {
        const move3d = move3dOf(name);
        if (!move3d) throw new Error(`No 3D movement for ${name}`);
        const stage = await getStage();
        if (isGone) return;
        stop = loop(canvas, move3d.seconds, (time) => {
          try {
            stage.paint(move3d, time, canvas);
            setState('shown');
          } catch {
            fail();
          }
        });
      })
      .catch(fail);
    return () => {
      isGone = true;
      clearTimeout(patience);
      stop();
    };
  }, [name]);

  return (
    // Not on the frame itself: a screen may place that one in its own way.
    <span className="relative block size-full">
      {state === 'slow' || state === 'failed' ? <Drawing move={move} /> : null}
      <canvas
        ref={ref}
        data-man={state}
        className={`absolute inset-0 size-full transition-opacity duration-300 ${
          state === 'shown' ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </span>
  );
}

/** Paints while at least half of the canvas is on the screen, sharp at any size. */
function loop(
  canvas: HTMLCanvasElement,
  seconds: number,
  paint: (time: number) => void,
) {
  let request = 0;
  let start: number | null = null;
  let last = -Infinity;
  let time = 0;
  let isOnScreen = false;
  const show = () => {
    const began = performance.now();
    paint(time);
    costs.set(canvas, Math.min(performance.now() - began, MOST_COST_MS));
  };
  const tick = (now: number) => {
    request = requestAnimationFrame(tick);
    start ??= now - time * seconds * 1000;
    // All cards together use at most half of the time. A slow phone gets fewer
    // pictures a second and still reacts to a tap.
    const together = [...costs.values()].reduce((sum, cost) => sum + cost, 0);
    if (now - last < Math.max(FRAME_MS, together * 2) - 2) return;
    last = now;
    time = ((now - start) / 1000 / seconds) % 1;
    show();
  };
  const size = new ResizeObserver(() => {
    const scale = Math.min(
      devicePixelRatio,
      2,
      MOST_PIXELS / Math.max(canvas.clientWidth, canvas.clientHeight, 1),
    );
    const width = Math.round(canvas.clientWidth * scale);
    const height = Math.round(canvas.clientHeight * scale);
    if (canvas.width === width && canvas.height === height) return;
    canvas.width = width;
    canvas.height = height;
    if (isOnScreen) show();
  });
  const view = new IntersectionObserver(
    ([entry]) => {
      cancelAnimationFrame(request);
      isOnScreen = entry.isIntersecting;
      start = null;
      if (entry.intersectionRatio >= 0.5) request = requestAnimationFrame(tick);
      // A card at the edge shows one still picture.
      else {
        if (isOnScreen) show();
        costs.delete(canvas);
      }
    },
    { threshold: [0, 0.5] },
  );
  size.observe(canvas);
  view.observe(canvas);
  return () => {
    cancelAnimationFrame(request);
    size.disconnect();
    view.disconnect();
    costs.delete(canvas);
  };
}

function Drawing({ move }: { move: Movement }) {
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
