'use client';

import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { ContestStats } from '@/lib/types';
import { CONTEST_START_TIME, CONTEST_END_TIME } from '@/lib/constants';
import { getContestStatus } from '@/lib/utils-contest';
import { BarChart3 } from 'lucide-react';

interface ContestProgressProps {
  stats: ContestStats;
}

function formatDuration(ms: number): string {
  const totalMinutes = Math.max(0, Math.floor(ms / 60000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}h ${minutes}m`;
}

export function ContestProgress({ stats }: ContestProgressProps) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const interval = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(interval);
  }, []);

  const totalDurationMs = CONTEST_END_TIME.getTime() - CONTEST_START_TIME.getTime();
  const currentMs = now?.getTime() ?? CONTEST_START_TIME.getTime();
  const elapsedMs = Math.min(Math.max(0, currentMs - CONTEST_START_TIME.getTime()), totalDurationMs);
  const timeProgressPct = totalDurationMs > 0 ? Math.round((elapsedMs / totalDurationMs) * 100) : 0;
  const status = now ? getContestStatus(now) : 'Live';

  const total = stats.totalSubmissions || 1;
  const acceptedPct = Math.round((stats.acceptedSubmissions / total) * 100);
  const rejectedPct = Math.round((stats.rejectedSubmissions / total) * 100);
  const pendingCount = Math.max(0, stats.totalSubmissions - stats.acceptedSubmissions - stats.rejectedSubmissions);
  const pendingPct = Math.max(0, 100 - acceptedPct - rejectedPct);

  return (
    <Card className="p-6 border border-border bg-card">
      <div className="flex items-center gap-2 mb-6">
        <BarChart3 className="w-5 h-5 text-primary" />
        <h3 className="text-lg font-bold text-foreground">Contest Progress Overview</h3>
      </div>

      <div className="space-y-5">
        <div>
          <div className="flex items-center justify-between mb-2 text-sm">
            <span className="text-muted-foreground">
              {status === 'Upcoming' ? 'Starts soon' : status === 'Ended' ? 'Contest duration' : 'Time elapsed'}
            </span>
            <span className="font-mono font-medium text-foreground" suppressHydrationWarning>
              {formatDuration(elapsedMs)} / {formatDuration(totalDurationMs)}
            </span>
          </div>
          <div className="w-full h-2.5 bg-border rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all"
              style={{ width: `${timeProgressPct}%` }}
              suppressHydrationWarning
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2 text-sm">
            <span className="text-muted-foreground">Submission verdicts</span>
            <span className="font-mono text-xs text-muted-foreground">{stats.totalSubmissions.toLocaleString()} total</span>
          </div>
          <div className="w-full h-2.5 bg-border rounded-full overflow-hidden flex">
            <div className="h-full bg-green-500" style={{ width: `${acceptedPct}%` }} />
            <div className="h-full bg-red-500" style={{ width: `${rejectedPct}%` }} />
            <div className="h-full bg-yellow-500" style={{ width: `${pendingPct}%` }} />
          </div>
          <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-green-500" /> Accepted ({stats.acceptedSubmissions})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-red-500" /> Rejected ({stats.rejectedSubmissions})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-yellow-500" /> Pending/Running ({pendingCount})
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}
