'use client';

import { useState, useMemo } from 'react';
import { useContest } from '@/hooks/use-contest';
import { sortParticipants, paginateArray, getTotalPages } from '@/lib/utils-contest';
import { exportLeaderboardCSV } from '@/lib/csv-export';
import { LeaderboardTable } from './leaderboard-table';
import { LeaderboardPodium } from './leaderboard-podium';
import { Pagination } from '@/components/ui/pagination';
import { Card } from '@/components/ui/card';
import { Trophy, RefreshCw, Lock, Unlock, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';

const ITEMS_PER_PAGE = 20;

export function LeaderboardContent() {
  const { participants, contestMode, setContestMode, isMounted } = useContest();
  const [currentPage, setCurrentPage] = useState(1);

  // Use frozen snapshot if available, otherwise use live leaderboard
  const displayParticipants = contestMode.isFrozen && contestMode.frozenLeaderboardSnapshot
    ? contestMode.frozenLeaderboardSnapshot
    : participants;

  const sortedParticipants = useMemo(() => {
    return sortParticipants([...displayParticipants], 'rank');
  }, [displayParticipants]);

  const totalPages = getTotalPages(sortedParticipants.length, ITEMS_PER_PAGE);
  const paginatedParticipants = paginateArray(sortedParticipants, currentPage, ITEMS_PER_PAGE);

  if (!isMounted) {
    return (
      <div className="p-8 space-y-6">
        <Skeleton className="h-48" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  // Top 3 for podium
  const topThree = sortedParticipants.slice(0, 3);

  return (
    <div className="p-8 space-y-6">
      {/* Header with freeze controls */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Trophy className="w-6 h-6 text-primary" />
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-bold text-foreground">Live Leaderboard</h2>
              {contestMode.isFrozen && (
                <Badge variant="destructive" className="gap-1">
                  <Lock className="w-3 h-3" />
                  Frozen
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground">
              Real-time rankings derived from submissions
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={() => exportLeaderboardCSV(sortedParticipants)}
            variant="outline"
            size="sm"
            className="gap-2"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
          <Button
            onClick={() => setContestMode({ isFrozen: !contestMode.isFrozen })}
            variant={contestMode.isFrozen ? 'destructive' : 'default'}
            size="sm"
            className="gap-2"
          >
            {contestMode.isFrozen ? (
              <>
                <Lock className="w-4 h-4" />
                Unfreeze
              </>
            ) : (
              <>
                <Unlock className="w-4 h-4" />
                Freeze Leaderboard
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Podium for top 3 */}
      {topThree.length > 0 && <LeaderboardPodium participants={topThree} />}

      {/* Full Leaderboard Table */}
      <Card className="border border-border bg-card overflow-hidden">
        <LeaderboardTable participants={paginatedParticipants} />
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      )}
    </div>
  );
}
