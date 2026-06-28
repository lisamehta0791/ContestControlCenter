'use client';

import { Participant } from '@/lib/types';
import { formatDate, getTimeAgo, formatPenalty } from '@/lib/utils-contest';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface ParticipantsTableProps {
  participants: Participant[];
  sortBy: 'rank' | 'points' | 'solved' | 'name' | 'penalty';
  onSortChange: (sortBy: 'rank' | 'points' | 'solved' | 'name' | 'penalty') => void;
}

export function ParticipantsTable({
  participants,
  sortBy,
  onSortChange,
}: ParticipantsTableProps) {
  const SortHeader = ({
    label,
    value,
  }: {
    label: string;
    value: 'rank' | 'points' | 'solved' | 'name' | 'penalty';
  }) => (
    <button
      onClick={() => onSortChange(value)}
      className="flex items-center gap-1 font-semibold text-foreground hover:text-primary transition-colors"
    >
      {label}
      {sortBy === value && <ChevronDown className="w-4 h-4" />}
    </button>
  );

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border bg-background/50">
            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
              <SortHeader label="Rank" value="rank" />
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
              <SortHeader label="Name" value="name" />
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
              Institution
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Country</th>
            <th className="px-6 py-4 text-right text-sm font-semibold text-foreground">
              <SortHeader label="Solved" value="solved" />
            </th>
            <th className="px-6 py-4 text-right text-sm font-semibold text-foreground">
              <SortHeader label="Points" value="points" />
            </th>
            <th className="px-6 py-4 text-right text-sm font-semibold text-foreground">
              <SortHeader label="Penalty" value="penalty" />
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
              Status
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
              Last Submission
            </th>
          </tr>
        </thead>
        <tbody>
          {participants.map((participant, idx) => (
            <tr
              key={participant.id}
              className="border-b border-border/50 hover:bg-background/50 transition-colors"
            >
              <td className="px-6 py-4 text-sm">
                <Badge
                  variant="outline"
                  className="bg-primary/10 text-primary border-primary/30"
                >
                  #{participant.rank}
                </Badge>
              </td>
              <td className="px-6 py-4 text-sm font-medium text-foreground">
                {participant.name}
              </td>
              <td className="px-6 py-4 text-sm text-muted-foreground">
                {participant.institution}
              </td>
              <td className="px-6 py-4 text-sm text-muted-foreground">{participant.country}</td>
              <td className="px-6 py-4 text-sm text-right font-mono font-semibold text-green-500">
                {participant.problemsSolved}
              </td>
              <td className="px-6 py-4 text-sm text-right font-mono font-semibold text-primary">
                {participant.totalPoints}
              </td>
              <td className="px-6 py-4 text-sm text-right font-mono text-muted-foreground">
                {formatPenalty(participant.penaltyTime)}
              </td>
              <td className="px-6 py-4 text-sm">
                <Badge
                  variant="outline"
                  className={
                    participant.status === 'Active'
                      ? 'bg-green-500/10 text-green-600 border-green-500/30 dark:text-green-400'
                      : 'bg-red-500/10 text-red-600 border-red-500/30 dark:text-red-400'
                  }
                >
                  {participant.status}
                </Badge>
              </td>
              <td className="px-6 py-4 text-sm text-muted-foreground">
                {getTimeAgo(participant.lastSubmissionTime)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {participants.length === 0 && (
        <div className="p-8 text-center">
          <p className="text-muted-foreground">No participants found</p>
        </div>
      )}
    </div>
  );
}
