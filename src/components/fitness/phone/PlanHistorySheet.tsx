'use client';

import type { LucideIcon } from 'lucide-react';
import {
  DeleteButton,
  IconTile,
  PhoneButton,
  ROW_CLASS,
  RowText,
  Tag,
} from '@/components/phone/kit';
import PhoneSheet from '@/components/phone/PhoneSheet';

export type PlanHistoryRow = {
  id: string;
  title: string;
  hint?: string;
  isActive: boolean;
};

/** Earlier meal or diet plans, with the option to go back to one. */
export default function PlanHistorySheet({
  title,
  icon,
  rows,
  isLoading,
  isBusy,
  onClose,
  onActivate,
  onDelete,
}: {
  title: string;
  icon: LucideIcon;
  rows: PlanHistoryRow[];
  isLoading: boolean;
  isBusy: boolean;
  onClose: () => void;
  onActivate?: (id: string) => void;
  onDelete?: (id: string) => void;
}) {
  return (
    <PhoneSheet title={title} onClose={onClose}>
      {rows.length ? (
        <ul className="divide-y divide-border">
          {rows.map((row) => (
            <li key={row.id} className={ROW_CLASS}>
              <IconTile icon={icon} tone={row.isActive ? 'accent' : 'soft'} />
              <RowText title={row.title} hint={row.hint} />
              {row.isActive ? (
                <Tag tone="accent">Active</Tag>
              ) : (
                <span className="flex items-center">
                  {onActivate ? (
                    <PhoneButton
                      tone="soft"
                      size="sm"
                      disabled={isBusy}
                      onClick={() => onActivate(row.id)}
                    >
                      Activate
                    </PhoneButton>
                  ) : null}
                  {onDelete ? (
                    <DeleteButton
                      label={`Delete ${row.title}`}
                      disabled={isBusy}
                      onDelete={() => onDelete(row.id)}
                    />
                  ) : null}
                </span>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p role="status" className="py-3 text-sm text-muted-foreground">
          {isLoading ? 'Loading' : 'No earlier plans yet.'}
        </p>
      )}
    </PhoneSheet>
  );
}
