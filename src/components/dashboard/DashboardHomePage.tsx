'use client';

import DailyActivityCalendar from '@/components/code/DailyActivityCalendar';
import { useGetProfileQuery } from '@/lib/services/profileApi';

export default function DashboardHomePage() {
  const { data: profile } = useGetProfileQuery();
  const firstName = (profile?.name ?? 'there').split(' ')[0];

  return (
    <main className="flex-1 overflow-y-auto pb-2">
      <div className="flex flex-col gap-5 sm:gap-6">
        <header className="pt-1 sm:pt-2">
          <h1 className="text-3xl font-bold tracking-tight text-foreground max-sm:text-2xl sm:text-4xl">
            Welcome back {firstName} 👋
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Track your daily coding practice and keep your streak going.
          </p>
        </header>

        <div className="ui-card w-full max-w-full overflow-hidden p-2 sm:max-w-xs">
          <DailyActivityCalendar variant="compact" />
        </div>
      </div>
    </main>
  );
}
