'use client';

import { Award, CheckCircle2, Circle } from 'lucide-react';
import type { DashboardAchievement } from '@/lib/fitness/dashboard/types';

type AchievementCardProps = {
  achievement: DashboardAchievement;
};

export default function AchievementCard({ achievement }: AchievementCardProps) {
  return (
    <article
      className={`rounded-xl border p-2.5 transition ${
        achievement.unlocked
          ? 'border-accent/40 bg-accent/10'
          : 'border-border bg-card opacity-70'
      }`}
    >
      <div className="flex items-start gap-2">
        <div
          className={`rounded-lg p-1.5 ${
            achievement.unlocked
              ? 'bg-accent/20 text-accent'
              : 'bg-muted text-muted-foreground'
          }`}
        >
          <Award className="size-3.5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h4 className="text-xs font-semibold text-foreground sm:text-sm">
              {achievement.title}
            </h4>
            {achievement.unlocked ? (
              <CheckCircle2 className="size-3 shrink-0 text-accent" />
            ) : (
              <Circle className="size-3 shrink-0 text-muted-foreground" />
            )}
          </div>
          <p className="mt-0.5 line-clamp-2 text-[11px] text-muted-foreground">
            {achievement.description}
          </p>
          {achievement.unlocked && achievement.unlockedAt ? (
            <p className="mt-0.5 text-[10px] text-muted-foreground">
              Unlocked {achievement.unlockedAt}
            </p>
          ) : null}
        </div>
      </div>
    </article>
  );
}
