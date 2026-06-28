'use client';

import { useContest } from '@/hooks/use-contest';
import { DashboardStats } from './dashboard-stats';
import { RecentActivity } from './recent-activity';
import { ProblemsOverview } from './problems-overview';
import { ContestProgress } from './contest-progress';
import { Skeleton } from '@/components/ui/skeleton';

export function DashboardContent() {
  const { stats, activities, isMounted } = useContest();

  return (
    <div className="p-8 space-y-6">
      {/* Statistics Cards */}
      <div suppressHydrationWarning>
        {isMounted && <DashboardStats stats={stats} />}
        {!isMounted && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        )}
      </div>

      {/* Contest Progress Overview */}
      {isMounted && <ContestProgress stats={stats} />}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ProblemsOverview />
        </div>
        <div>
          <RecentActivity activities={activities.slice(0, 10)} />
        </div>
      </div>
    </div>
  );
}
