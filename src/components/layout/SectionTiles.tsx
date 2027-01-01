'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { Check, House, Settings, type LucideIcon } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { SMALL_CLASS } from '@/components/phone/kit';
import {
  FITNESS_PHONE_MORE,
  isFitnessPhonePageActive,
} from '@/lib/fitness/navConfig';
import { prefetchPortalModule } from '@/lib/lazy/pages';
import {
  getBottomNavHref,
  type PortalModule,
  type PortalModuleId,
} from '@/lib/navigation/portalModules';
import { useGetTodosQuery } from '@/lib/services/todosApi';
import { useSettings } from '@/providers/SettingsProvider';

type Tile = {
  id: PortalModuleId;
  hint: string;
  tone: string;
  art?: ReactNode;
};

/** In the order they fill the two columns. Home has its own row below them. */
const TILES: readonly Tile[] = [
  {
    id: 'todo',
    hint: 'Things to do',
    tone: 'bg-accent text-accent-foreground',
  },
  {
    id: 'design',
    hint: 'Whiteboards',
    tone: 'bg-pastel-peach text-foreground',
    art: <DesignArt />,
  },
  {
    id: 'coding-challenges',
    hint: 'Practice',
    tone: 'bg-pastel-lavender text-foreground',
    art: <CodeArt />,
  },
  {
    id: 'career',
    hint: 'Resumes and applications',
    tone: 'bg-pastel-sky text-foreground',
    art: <CareerArt />,
  },
];

const TILE_CLASS =
  'relative flex overflow-hidden outline-none transition-transform focus-visible:ring-2 focus-visible:ring-white active:scale-[0.97] motion-reduce:transition-none';

/** Everything outside the five Fitness tabs. Opens above the bottom bar. */
export default function SectionTiles({
  id,
  onNavigate,
}: {
  id: string;
  onNavigate: () => void;
}) {
  const { visibleModules } = useSettings();
  const pathname = usePathname();
  const find = (moduleId: PortalModuleId) =>
    visibleModules.find((module) => module.id === moduleId);

  const tiles = TILES.flatMap((tile) => {
    const portalModule = find(tile.id);
    return portalModule ? [{ ...tile, portalModule }] : [];
  });
  // Todo is as tall as two tiles when that leaves no hole next to it.
  const isTodoTall = tiles[0]?.id === 'todo' && tiles.length >= 3;
  const cells = tiles.length + (isTodoTall ? 1 : 0);
  const home = find('dashboard');

  return (
    <div
      id={id}
      role="group"
      aria-label="Other sections"
      className="section-tiles absolute bottom-full left-1/2 grid max-h-[calc(100dvh-7rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] w-[min(38.75rem,calc(100vw-1.5rem))] -translate-x-1/2 grid-cols-2 gap-2.5 overflow-y-auto p-1 pb-3"
    >
      {tiles.map(({ id: tileId, hint, tone, art, portalModule }, index) => {
        const isTodo = tileId === 'todo';
        const isWide = index === tiles.length - 1 && cells % 2 === 1;
        return (
          <ModuleLink
            key={tileId}
            portalModule={portalModule}
            onNavigate={onNavigate}
            className={`min-h-[7.25rem] flex-col justify-between rounded-[1.625rem] p-4 ${tone} ${
              isTodo && isTodoTall ? 'row-span-2' : ''
            } ${isWide ? 'col-span-2' : ''}`}
          >
            {art}
            {isTodo ? (
              <TodoTile title={portalModule.shortName} hint={hint} />
            ) : (
              <>
                <TileTitle>{portalModule.shortName}</TileTitle>
                <span className={`relative ${SMALL_CLASS}`}>{hint}</span>
              </>
            )}
          </ModuleLink>
        );
      })}

      {home ? (
        <ModuleLink
          portalModule={home}
          onNavigate={onNavigate}
          className="col-span-2 min-h-14 items-center justify-between gap-3 rounded-[1.375rem] bg-card px-4 text-foreground"
        >
          <TileTitle>{home.shortName}</TileTitle>
          <span className={`flex items-center gap-2.5 ${SMALL_CLASS}`}>
            Overview of everything
            <House className="size-5" aria-hidden />
          </span>
        </ModuleLink>
      ) : null}

      <ul className="col-span-2 grid grid-cols-4 gap-2.5">
        {FITNESS_PHONE_MORE.map(({ id: pageId, ...page }) => (
          <SmallTile
            key={pageId}
            {...page}
            isActive={isFitnessPhonePageActive(page.href, pathname)}
            onNavigate={onNavigate}
          />
        ))}
        <SmallTile
          label="Settings"
          icon={Settings}
          href="/settings"
          onNavigate={onNavigate}
        />
      </ul>
    </div>
  );
}

function ModuleLink({
  portalModule,
  onNavigate,
  className,
  children,
}: {
  portalModule: PortalModule;
  onNavigate: () => void;
  className: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={getBottomNavHref(portalModule)}
      onClick={onNavigate}
      onTouchStart={() => prefetchPortalModule(portalModule.id)}
      onFocus={() => prefetchPortalModule(portalModule.id)}
      className={`${TILE_CLASS} ${className}`}
    >
      {children}
    </Link>
  );
}

function SmallTile({
  label,
  icon: Icon,
  href,
  isActive = false,
  onNavigate,
}: {
  label: string;
  icon: LucideIcon;
  href: string;
  isActive?: boolean;
  onNavigate: () => void;
}) {
  return (
    <li>
      <Link
        href={href}
        aria-current={isActive ? 'page' : undefined}
        onClick={onNavigate}
        className={`${TILE_CLASS} min-h-[4.25rem] flex-col items-center justify-center gap-1.5 rounded-[1.375rem] text-[13px] font-semibold leading-4 ${
          isActive
            ? 'bg-accent text-accent-foreground'
            : 'bg-sidebar-bg text-[var(--sidebar-hover-fg)] dark:ring-1 dark:ring-inset dark:ring-sidebar-border'
        }`}
      >
        <Icon className="size-5" aria-hidden />
        {label}
      </Link>
    </li>
  );
}

function TileTitle({ children }: { children: ReactNode }) {
  return (
    <span className="relative text-xl font-bold leading-6 tracking-[-0.5px]">
      {children}
    </span>
  );
}

/** The next few open todos. Without them it is a plain tile. */
function TodoTile({ title, hint }: { title: string; hint: string }) {
  const { data: todos } = useGetTodosQuery();
  const open = todos?.filter((todo) => todo.status !== 'done') ?? [];
  const summary = !todos
    ? hint
    : open.length
      ? `${open.length} left`
      : 'All done';

  return (
    <>
      <span className="relative">
        <TileTitle>{title}</TileTitle>
        {open.length ? (
          <span className={`mt-3 flex flex-col gap-2 ${SMALL_CLASS}`}>
            {open.slice(0, 3).map((todo) => (
              <span key={todo.id} className="flex items-center gap-2">
                <span
                  aria-hidden
                  className="size-[18px] shrink-0 rounded-md border-2 border-current"
                />
                <span className="min-w-0 truncate">{todo.title}</span>
              </span>
            ))}
          </span>
        ) : null}
      </span>
      <span
        className={`relative flex items-center gap-1.5 font-semibold ${SMALL_CLASS}`}
      >
        {todos && !open.length ? <Check className="size-4" aria-hidden /> : null}
        {summary}
      </span>
    </>
  );
}

const ART_CLASS =
  'pointer-events-none absolute inset-y-0 right-0 h-full fill-none stroke-current max-[340px]:hidden';

function DesignArt() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 170 132"
      className={`${ART_CLASS} [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:2.5]`}
    >
      <rect x="98" y="16" width="52" height="28" rx="7" className="fill-card" />
      <path d="M124 44v16M124 60H112v12M124 60h28v12" />
      <rect x="98" y="72" width="28" height="26" rx="7" className="fill-pastel-sky" />
      <path
        d="M137 76c0-5 28-5 28 0v20c0 5-28 5-28 0zM137 76c0 5 28 5 28 0"
        className="fill-accent"
      />
    </svg>
  );
}

function CodeArt() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 170 132"
      className={`${ART_CLASS} [stroke-linecap:round] [stroke-width:7]`}
    >
      <path d="M92 26h34M106 62h22M92 98h16" />
      <path d="M106 44h44M120 80h34" className="stroke-card" />
      <path d="M140 62h16" className="stroke-accent" />
    </svg>
  );
}

function CareerArt() {
  return (
    <svg
      aria-hidden
      viewBox="200 0 160 118"
      className={`${ART_CLASS} [stroke-width:2.5]`}
    >
      <rect
        x="226"
        y="22"
        width="68"
        height="92"
        rx="8"
        transform="rotate(-8 262 70)"
        className="fill-pastel-lavender"
      />
      <g transform="rotate(7 300 74)">
        <rect x="268" y="18" width="70" height="98" rx="8" className="fill-card" />
        <circle cx="286" cy="38" r="8" className="fill-accent" />
        <path
          d="M302 34h24M302 43h16M280 60h46M280 71h46M280 82h30"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
