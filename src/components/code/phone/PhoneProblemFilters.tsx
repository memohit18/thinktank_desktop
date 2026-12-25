'use client';

import { Chips, MultiChips, PhoneButton } from '@/components/phone/kit';
import PhoneSheet from '@/components/phone/PhoneSheet';
import type { ProblemList } from '@/hooks/useProblemList';

const toOption = (value: string) => ({ value, label: value });

/** Filters apply at once. A second tap on a choice takes it off. */
export default function PhoneProblemFilters({
  list,
  onClose,
}: {
  list: ProblemList;
  onClose: () => void;
}) {
  const { filters, category, difficulty, totalItems } = list;
  return (
    <PhoneSheet
      title="Filters"
      onClose={onClose}
      footer={
        <div className="grid grid-cols-2 gap-2">
          <PhoneButton
            tone="soft"
            disabled={!list.hasActiveFilters}
            onClick={list.clearFilters}
          >
            Clear filters
          </PhoneButton>
          <PhoneButton onClick={onClose}>
            {list.isFetching ? 'Counting' : `Show ${totalItems}`}
          </PhoneButton>
        </div>
      }
    >
      <Group title="Difficulty">
        <Chips
          label="Difficulty"
          options={(filters?.difficulties ?? []).map(toOption)}
          value={difficulty}
          onChange={(value) =>
            list.setDifficulty(value === difficulty ? 'all' : value)
          }
        />
      </Group>
      <Group title="Category">
        <Chips
          label="Category"
          options={(filters?.categories ?? []).map(toOption)}
          value={category}
          onChange={(value) =>
            list.setCategory(value === category ? 'all' : value)
          }
        />
      </Group>
      {filters?.tags.length && list.canFilterByTag ? (
        <Group title="Tags">
          <MultiChips
            label="Tags"
            options={filters.tags.map(toOption)}
            values={list.selectedTags}
            onToggle={list.toggleTag}
          />
        </Group>
      ) : null}
    </PhoneSheet>
  );
}

function Group({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-[13px] font-semibold leading-[18px]">{title}</h3>
      {children}
    </div>
  );
}
