'use client';
import Button from '@/components/ui/Button';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { DesignIconBadge } from '@/components/design/icons/DesignSystemIcon';
import CollapsibleSection from '@/components/ui/CollapsibleSection';
import {
  DESIGN_PALETTE,
  PALETTE_CATEGORIES,
  type PaletteItem,
  type PaletteResource,
} from '@/lib/design/palette';

export type PaletteSelection = {
  item: PaletteItem;
  resource: PaletteResource;
};

type ComponentPaletteProps = {
  onAdd: (selection: PaletteSelection) => void;
};

export default function ComponentPalette({ onAdd }: ComponentPaletteProps) {
  const [expandedType, setExpandedType] = useState<string | null>(null);

  return (
    <aside className="flex min-h-0 min-w-0 flex-1 flex-col bg-card">
      <div className="border-b border-border px-3 py-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Components
        </p>
        <p className="mt-1 text-[11px] text-muted-foreground">
          Open a section, then pick a resource to add
        </p>
      </div>

      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-3">
        {PALETTE_CATEGORIES.map((category) => {
          const items = DESIGN_PALETTE.filter(
            (item) => item.category === category,
          );
          if (items.length === 0) {
            return null;
          }

          return (
            <CollapsibleSection
              key={category}
              title={category}
              defaultOpen={false}
              contentClassName="mt-1.5"
            >
              <ul className="space-y-1.5">
                {items.map((item) => {
                  const isExpanded = expandedType === item.type;

                  return (
                    <li key={item.type}>
                      <Button variant="none"
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() =>
                          setExpandedType(isExpanded ? null : item.type)
                        }
                        className={`flex w-full items-center gap-2.5 rounded-lg border px-2.5 py-2 text-left transition-colors ${
                          isExpanded
                            ? 'border-accent/50 bg-muted/60'
                            : 'border-border bg-background hover:border-accent/50 hover:bg-muted/60'
                        }`}
                      >
                        <DesignIconBadge
                          componentType={item.type}
                          abbr={item.label.slice(0, 2)}
                          accent={item.accent}
                          size="sm"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs font-medium text-foreground">
                            {item.label}
                          </span>
                          <span className="block truncate text-[10px] text-muted-foreground">
                            {item.description}
                          </span>
                        </span>
                        <ChevronDown
                          className={`size-3.5 shrink-0 text-muted-foreground transition-transform duration-200 ${
                            isExpanded ? 'rotate-0' : '-rotate-90'
                          }`}
                          aria-hidden
                        />
                      </Button>

                      {isExpanded ? (
                        <ul className="mt-1.5 space-y-1 border-l border-border ml-3 pl-2">
                          {item.resources.map((resource) => {
                            const accent = resource.accent ?? item.accent;
                            return (
                              <li key={resource.id}>
                                <Button variant="none"
                                  type="button"
                                  onClick={() => onAdd({ item, resource })}
                                  className="flex w-full items-center gap-2 rounded-md border border-transparent px-2 py-1.5 text-left transition-colors hover:border-border hover:bg-background"
                                >
                                  <DesignIconBadge
                                    resourceId={resource.id}
                                    componentType={item.type}
                                    abbr={resource.abbr}
                                    accent={accent}
                                    size="sm"
                                  />
                                  <span className="min-w-0">
                                    <span className="block truncate text-[11px] font-medium text-foreground">
                                      {resource.label}
                                    </span>
                                    <span className="block truncate text-[10px] text-muted-foreground">
                                      {resource.description}
                                    </span>
                                  </span>
                                </Button>
                              </li>
                            );
                          })}
                        </ul>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </CollapsibleSection>
          );
        })}
      </div>
    </aside>
  );
}
