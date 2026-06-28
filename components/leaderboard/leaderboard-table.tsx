'use client';

import { Participant } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { formatPenalty } from '@/lib/utils-contest';

interface LeaderboardTableProps {
  participants: Participant[];
}

export function LeaderboardTable({ participants }: LeaderboardTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border bg-background/50">
            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Rank</th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Name</th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
              Institution
            </th>
            <th className="px-6 py-4 text-right text-sm font-semibold text-foreground">
              Points
            </th>
            <th className="px-6 py-4 text-right text-sm font-semibold text-foreground">
              Problems
            </th>
            <th className="px-6 py-4 text-right text-sm font-semibold text-foreground">
              Penalty
            </th>
            <th className="px-6 py-4 text-right text-sm font-semibold text-foreground">
              Accuracy
            </th>
          </tr>
        </thead>
        <tbody>
          {participants.map((participant, idx) => {
            // Calculate accuracy rate
            const totalParticipantSubmissions = participant.submissions.length;
            const acceptedSubmissions = participant.submissions.filter(
              s => s.verdict === 'Accepted'
            ).length;
            const accuracy =
              totalParticipantSubmissions > 0
                ? Math.round((acceptedSubmissions / totalParticipantSubmissions) * 100)
                : 0;

            // Highlight top 3
            const isTopThree = participant.rank <= 3;

            return (
              <tr
                key={participant.id}
                className={`border-b border-border/50 transition-colors ${
                  isTopThree
                    ? 'bg-primary/5 hover:bg-primary/10'
                    : 'hover:bg-background/50'
                }`}
              >
                <td className="px-6 py-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className={`${
                        participant.rank === 1
                          ? 'bg-yellow-500/20 text-yellow-600 border-yellow-500/30 dark:text-yellow-400'
                          : participant.rank === 2
                            ? 'bg-gray-400/20 text-gray-600 border-gray-400/30 dark:text-gray-400'
                            : participant.rank === 3
                              ? 'bg-orange-600/20 text-orange-700 border-orange-600/30 dark:text-orange-400'
                              : 'bg-primary/10 text-primary border-primary/30'
                      }`}
                    >
                      #{participant.rank}
                    </Badge>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm font-medium text-foreground">
                  {participant.name}
                </td>
                <td className="px-6 py-4 text-sm text-muted-foreground">
                  {participant.institution}
                </td>
                <td className="px-6 py-4 text-sm text-right">
                  <span className="font-mono font-bold text-primary">
                    {participant.totalPoints}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-right">
                  <span className="font-mono font-bold text-green-500">
                    {participant.problemsSolved}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-right font-mono text-muted-foreground">
                  {formatPenalty(participant.penaltyTime)}
                </td>
                <td className="px-6 py-4 text-sm text-right">
                  <div className="flex items-center justify-end gap-2">
                    <div className="w-16 h-1.5 bg-border rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-500 transition-all"
                        style={{ width: `${accuracy}%` }}
                      />
                    </div>
                    <span className="font-mono text-xs text-muted-foreground w-8">
                      {accuracy}%
                    </span>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {participants.length === 0 && (
        <div className="p-8 text-center">
          <p className="text-muted-foreground">No participants in leaderboard</p>
        </div>
      )}
    </div>
  );
}
