'use client';

import { PageLayout } from '@/components/page-layout';
import { LeaderboardContent } from '@/components/leaderboard/leaderboard-content';

export default function LeaderboardPage() {
  return (
    <PageLayout contestName="Live Leaderboard" showCountdown>
      <LeaderboardContent />
    </PageLayout>
  );
}
