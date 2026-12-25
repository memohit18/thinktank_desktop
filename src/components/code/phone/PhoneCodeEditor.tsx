'use client';

import { useRef } from 'react';
import { Maximize2, Minimize2, RotateCcw, Undo2 } from 'lucide-react';
import Button from '@/components/ui/Button';

const INDENT = '    ';

/** Keys that are hard to reach on a phone keyboard. */
const KEYS = [
  { label: 'Tab', text: INDENT, caretBack: 0 },
  { label: '( )', text: '()', caretBack: 1 },
  { label: '[ ]', text: '[]', caretBack: 1 },
  { label: ':', text: ':', caretBack: 0 },
  { label: '=', text: '=', caretBack: 0 },
];

/**
 * A plain text area, because Monaco does not support touch keyboards. Edits go
 * through execCommand, the only way to keep the browser's own undo history.
 */
export default function PhoneCodeEditor({
  value,
  onChange,
  onReset,
  isWide,
  onWideChange,
}: {
  value: string;
  onChange: (value: string) => void;
  onReset: () => void;
  isWide: boolean;
  onWideChange: (isWide: boolean) => void;
}) {
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const lineCount = Math.max(value.split('\n').length, 12);

  const insert = (text: string, caretBack = 0) => {
    const area = areaRef.current;
    if (!area) return;
    area.focus();
    document.execCommand('insertText', false, text);
    if (caretBack) {
      const caret = area.selectionStart - caretBack;
      area.setSelectionRange(caret, caret);
    }
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
    const { selectionStart } = event.currentTarget;
    const line = value.slice(0, selectionStart).split('\n').at(-1) ?? '';
    const indent = line.match(/^ */)?.[0] ?? '';
    const deeper = line.trimEnd().endsWith(':') ? INDENT : '';
    if (!indent && !deeper) return;
    event.preventDefault();
    insert(`\n${indent}${deeper}`);
  };

  return (
    <>
      <section
        aria-label="Your solution"
        className="flex flex-col rounded-[1.375rem] bg-inverse pb-3 text-inverse-foreground"
      >
        <div className="flex items-center justify-between pl-5 pr-2 pt-1">
          <p className="text-[13px] opacity-70">solution.py</p>
          <div className="flex">
            <ToolButton icon={RotateCcw} label="Reset code" onClick={onReset} />
            <ToolButton
              icon={isWide ? Minimize2 : Maximize2}
              label={isWide ? 'Leave full screen' : 'Full screen'}
              onClick={() => onWideChange(!isWide)}
            />
          </div>
        </div>
        {/* iPhones zoom the page in when a field with smaller text gets focus. */}
        <div className="flex font-mono text-[13px] leading-5 supports-[(-webkit-touch-callout:none)]:text-base supports-[(-webkit-touch-callout:none)]:leading-6">
          <pre
            aria-hidden
            className="w-11 shrink-0 select-none pr-3 text-right opacity-60"
          >
            {Array.from({ length: lineCount }, (_, index) => index + 1).join(
              '\n',
            )}
          </pre>
          <textarea
            ref={areaRef}
            aria-label="Code"
            rows={lineCount}
            wrap="off"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={onKeyDown}
            spellCheck={false}
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            className="min-w-0 flex-1 resize-none overflow-x-auto overflow-y-hidden bg-transparent pr-4 caret-accent outline-none [tab-size:4]"
          />
        </div>
      </section>

      <div role="group" aria-label="Keys" className="grid grid-cols-6 gap-2">
        {KEYS.map(({ label, text, caretBack }) => (
          <KeyButton
            key={label}
            label={label}
            onClick={() => insert(text, caretBack)}
          >
            {label}
          </KeyButton>
        ))}
        <KeyButton
          label="Undo"
          onClick={() => {
            areaRef.current?.focus();
            document.execCommand('undo');
          }}
        >
          <Undo2 className="size-4" aria-hidden />
        </KeyButton>
      </div>
    </>
  );
}

function ToolButton({
  icon: Icon,
  label,
  onClick,
}: {
  icon: typeof RotateCcw;
  label: string;
  onClick: () => void;
}) {
  return (
    <Button
      variant="none"
      debounce={false}
      aria-label={label}
      onClick={onClick}
      className="grid size-11 place-items-center"
    >
      <Icon className="size-[18px]" aria-hidden />
    </Button>
  );
}

function KeyButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Button
      variant="none"
      debounce={false}
      aria-label={label}
      // Keeps the focus, and so the phone keyboard, on the code.
      onPointerDown={(event) => event.preventDefault()}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className="grid h-11 place-items-center rounded-xl bg-card text-[13px] font-semibold"
    >
      {children}
    </Button>
  );
}
