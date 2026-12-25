'use client';

import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { GripVertical } from 'lucide-react';
import PhoneFullScreen from '@/components/phone/PhoneFullScreen';
import {
  BackHeader,
  IconTile,
  LIST_CLASS,
  SMALL_CLASS,
  Toggle,
} from '@/components/phone/kit';
import { useHomeShortcuts } from '@/hooks/useHomeShortcuts';

type Drag = {
  id: string;
  /** Finger position when the row was last in its own place. */
  startY: number;
  offset: number;
};

/** Settings, Home shortcuts. Order and switches save as they change. */
export default function PhoneShortcuts() {
  const { shortcuts, setOn, move } = useHomeShortcuts();
  const [drag, setDrag] = useState<Drag | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const listRef = useRef<HTMLUListElement>(null);

  function moveBy(index: number, step: 1 | -1) {
    const { id, label } = shortcuts[index];
    const target = shortcuts[index + step];
    if (!target) return false;
    move(id, target.id);
    setAnnouncement(
      `${label} is number ${index + step + 1} of ${shortcuts.length}`,
    );
    return true;
  }

  function onPointerMove(event: PointerEvent, index: number) {
    if (!drag || drag.id !== shortcuts[index].id) return;
    const rowHeight =
      (listRef.current?.scrollHeight ?? 0) / shortcuts.length || 1;
    const offset = event.clientY - drag.startY;
    const step = offset > 0 ? 1 : -1;
    // Swap once the row covers more than half of its neighbour.
    if (Math.abs(offset) > rowHeight / 2 && moveBy(index, step)) {
      setDrag({
        ...drag,
        startY: drag.startY + step * rowHeight,
        offset: offset - step * rowHeight,
      });
      return;
    }
    setDrag({ ...drag, offset });
  }

  function onKeyDown(event: KeyboardEvent, index: number) {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    moveBy(index, event.key === 'ArrowDown' ? 1 : -1);
  }

  return (
    <PhoneFullScreen
      header={
        <BackHeader
          href="/settings"
          backLabel="Back to settings"
          title="Home shortcuts"
        />
      }
    >
      <p className={`text-muted-foreground ${SMALL_CLASS}`}>
        Drag to reorder. Home shows the first nine that are on.
      </p>
      <ul ref={listRef} className={LIST_CLASS}>
        {shortcuts.map(({ id, label, icon, tone, on }, index) => {
          const isDragged = drag?.id === id;
          return (
            <li
              key={id}
              className={`flex min-h-[68px] items-center gap-3 ${
                isDragged ? 'relative z-10 rounded-2xl bg-card shadow-lg' : ''
              }`}
              style={
                isDragged
                  ? { transform: `translateY(${drag.offset}px)` }
                  : undefined
              }
            >
              <button
                type="button"
                aria-label={`Move ${label}`}
                aria-description="Use the up and down arrow keys"
                className="-ml-3 -mr-2 grid h-11 w-10 shrink-0 cursor-grab touch-none place-items-center text-muted-foreground"
                onPointerDown={(event) => {
                  event.currentTarget.setPointerCapture(event.pointerId);
                  setDrag({ id, startY: event.clientY, offset: 0 });
                }}
                onPointerMove={(event) => onPointerMove(event, index)}
                onPointerUp={() => setDrag(null)}
                onPointerCancel={() => setDrag(null)}
                onKeyDown={(event) => onKeyDown(event, index)}
              >
                <GripVertical className="size-[18px]" aria-hidden />
              </button>
              <IconTile icon={icon} tone={tone} />
              <span className="min-w-0 flex-1 text-sm font-semibold">
                {label}
              </span>
              <Toggle
                label={`Show ${label} on Home`}
                checked={on}
                onChange={(next) => setOn(id, next)}
              />
            </li>
          );
        })}
      </ul>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </PhoneFullScreen>
  );
}
