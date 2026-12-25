'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Box, Plus, Search, SearchX, WifiOff, X } from 'lucide-react';
import {
  DesignThumbnail,
  KIND_LABEL,
} from '@/components/design/phone/designParts';
import AppBarActions from '@/components/layout/AppBarActions';
import {
  CARD_TITLE_CLASS,
  Chips,
  DeleteButton,
  EmptyCard,
  Hero,
  LoadingCards,
  PhoneButton,
  PhonePage,
  RoundButton,
  SearchField,
  SMALL_CLASS,
  Tag,
  TITLE_CLASS,
} from '@/components/phone/kit';
import type { DesignList } from '@/hooks/useDesignList';
import { isLocalDesignId, readLocalDraft } from '@/lib/design/localDrafts';
import type { DesignListItem } from '@/lib/design/types';
import { timeAgo } from '@/lib/phoneFormat';
import { useGetDesignPreviewQuery } from '@/lib/services/designApi';

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'HLD', label: 'High level' },
  { value: 'LLD', label: 'Low level' },
  { value: 'drafts', label: 'Drafts' },
] as const;

type Filter = (typeof FILTERS)[number]['value'];

/** The Design page. The desktop version is DesignListPage. */
export default function PhoneDesigns({ list }: { list: DesignList }) {
  const [filter, setFilter] = useState<Filter>('all');
  const [isSearching, setIsSearching] = useState(false);
  const [query, setQuery] = useState('');
  const { items, isError, hasLoaded, isLoading } = list;

  const shown = useMemo(() => {
    const search = query.trim().toLowerCase();
    return items.filter(
      (item) =>
        (filter === 'all' ||
          (filter === 'drafts'
            ? isLocalDesignId(item.id)
            : item.kind === filter)) &&
        item.name.toLowerCase().includes(search),
    );
  }, [items, filter, query]);

  const closeSearch = () => {
    setIsSearching(false);
    setQuery('');
  };

  let content;
  if (isLoading && !hasLoaded) {
    content = <LoadingCards label="Loading designs" />;
  } else if (isError) {
    content = (
      <EmptyCard
        icon={WifiOff}
        tone="peach"
        title="Designs did not load"
        message="Check your connection and try again."
      >
        <PhoneButton
          disabled={list.isFetching}
          onClick={() => void list.refetch()}
        >
          Try again
        </PhoneButton>
      </EmptyCard>
    );
  } else if (items.length === 0) {
    content = (
      <EmptyCard
        icon={Box}
        tone="peach"
        title="No designs yet"
        message="Create your first whiteboard. It stays on this phone until you save it to your account."
      >
        <PhoneButton icon={Plus} onClick={list.create}>
          Create design
        </PhoneButton>
      </EmptyCard>
    );
  } else {
    content = (
      <>
        <AppBarActions path="/design">
          <RoundButton
            icon={isSearching ? X : Search}
            label={isSearching ? 'Close search' : 'Search designs'}
            tone="card"
            debounce={false}
            onClick={() => (isSearching ? closeSearch() : setIsSearching(true))}
          />
        </AppBarActions>

        {isSearching ? (
          <SearchField
            on="page"
            autoFocus
            placeholder="Search by name"
            value={query}
            onChange={setQuery}
          />
        ) : (
          <Hero tone="peach">
            <h2 className={TITLE_CLASS}>Sketch your next system</h2>
            <p className="mb-4 mt-2 text-sm leading-[21px]">
              Map services, data stores and queues on a whiteboard.
            </p>
            <PhoneButton
              tone="ink"
              icon={Plus}
              className="w-full"
              onClick={list.create}
            >
              Create design
            </PhoneButton>
          </Hero>
        )}

        <Chips
          label="Show"
          on="page"
          scroll
          options={FILTERS}
          value={filter}
          onChange={setFilter}
        />

        {shown.length ? (
          <ul aria-label="Designs" className="flex flex-col gap-5">
            {shown.map((item) => (
              <li key={item.id}>
                <DesignCard
                  item={item}
                  isDeleting={list.isDeleting}
                  onDelete={() => list.remove(item.id)}
                />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyCard
            icon={SearchX}
            tone="peach"
            title="No designs found"
            message={
              query
                ? `No design here is called “${query}”.`
                : 'You have no designs of this type.'
            }
          />
        )}
      </>
    );
  }

  return (
    <main className="-mx-5 min-h-0 flex-1 overflow-y-auto px-5 pb-4 sm:mx-0 sm:px-0">
      <PhonePage>
        {list.actionError ? (
          <p
            role="alert"
            className="rounded-2xl bg-difficulty-hard-bg px-4 py-3 text-[13px] leading-[18px] text-difficulty-hard-text"
          >
            {list.actionError}
          </p>
        ) : null}
        {content}
      </PhonePage>
    </main>
  );
}

function DesignCard({
  item,
  isDeleting,
  onDelete,
}: {
  item: DesignListItem;
  isDeleting: boolean;
  onDelete: () => Promise<void>;
}) {
  const isDraft = isLocalDesignId(item.id);
  const edited = timeAgo(item.updatedAt);
  return (
    <article className="relative rounded-[1.375rem] bg-card p-4">
      <Thumbnail item={item} />
      <div className="mt-3 flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <h2 className={`truncate ${CARD_TITLE_CLASS}`}>
            {/* The link covers the card; the delete button lies above it. */}
            <Link
              href={`/design/board/${item.id}`}
              className="after:absolute after:inset-0 after:rounded-[1.375rem]"
            >
              {item.name || 'Untitled design'}
            </Link>
          </h2>
          <p className={`mt-0.5 text-muted-foreground ${SMALL_CLASS}`}>
            {isDraft
              ? 'Saved on this phone only'
              : [
                  KIND_LABEL[item.kind],
                  edited &&
                    `edited ${edited.charAt(0).toLowerCase()}${edited.slice(1)}`,
                ]
                  .filter(Boolean)
                  .join(', ')}
          </p>
        </div>
        {isDraft ? <Tag tone="peach">Draft</Tag> : null}
        <div className="relative z-10">
          <DeleteButton
            label={`Delete ${item.name}`}
            disabled={isDeleting}
            onDelete={onDelete}
          />
        </div>
      </div>
    </article>
  );
}

/** Drafts are drawn from this phone, saved designs once they scroll into view. */
function Thumbnail({ item }: { item: DesignListItem }) {
  const ref = useRef<HTMLDivElement>(null);
  const [wasSeen, setWasSeen] = useState(false);
  // The list stays mounted while a board is open and saves itself.
  const isListOpen = usePathname() === '/design';
  const isDraft = isLocalDesignId(item.id);

  useEffect(() => {
    if (!ref.current || isDraft) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setWasSeen(true);
        observer.disconnect();
      },
      { rootMargin: '200px' },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [isDraft]);

  const { data: preview } = useGetDesignPreviewQuery(
    { id: item.id, updatedAt: item.updatedAt },
    { skip: isDraft || !wasSeen || !isListOpen || item.nodeCount === 0 },
  );
  const graph = isDraft ? readLocalDraft(item.id)?.graph : preview?.graph;

  return (
    <div
      ref={ref}
      className="grid h-28 place-items-center overflow-hidden rounded-2xl bg-pastel-peach/40 p-2.5"
    >
      {item.nodeCount === 0 ? (
        <p className={`text-muted-foreground ${SMALL_CLASS}`}>Empty board</p>
      ) : graph ? (
        <DesignThumbnail graph={graph} />
      ) : null}
    </div>
  );
}
