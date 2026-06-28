'use client';

import { Submission } from '@/lib/types';
import { formatDate, getTimeAgo, getVerdictColor } from '@/lib/utils-contest';
import { ChevronDown, RotateCw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface SubmissionsTableProps {
  submissions: Submission[];
  sortBy: 'time' | 'points' | 'verdict';
  onSortChange: (sortBy: 'time' | 'points' | 'verdict') => void;
  onRejudgeClick?: (submission: Submission) => void;
}

export function SubmissionsTable({
  submissions,
  sortBy,
  onSortChange,
  onRejudgeClick,
}: SubmissionsTableProps) {
  const SortHeader = ({ label, value }: { label: string; value: 'time' | 'points' | 'verdict' }) => (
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
              Participant
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
              Problem
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
              <SortHeader label="Verdict" value="verdict" />
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
              Language
            </th>
            <th className="px-6 py-4 text-right text-sm font-semibold text-foreground">
              <SortHeader label="Points" value="points" />
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
              Details
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
              <SortHeader label="Time" value="time" />
            </th>
            <th className="px-6 py-4 text-center text-sm font-semibold text-foreground">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {submissions.map(submission => (
            <tr
              key={submission.id}
              className="border-b border-border/50 hover:bg-background/50 transition-colors"
            >
              <td className="px-6 py-4 text-sm font-medium text-foreground">
                {submission.participantName}
              </td>
              <td className="px-6 py-4 text-sm">
                <Badge variant="outline" className="font-mono">
                  {submission.problemCode}
                </Badge>
              </td>
              <td className="px-6 py-4 text-sm">
                <Badge
                  variant="outline"
                  className={getVerdictColor(submission.verdict)}
                >
                  {submission.verdict}
                </Badge>
              </td>
              <td className="px-6 py-4 text-sm font-mono text-muted-foreground">
                {submission.language}
              </td>
              <td className="px-6 py-4 text-sm text-right font-mono font-semibold text-primary">
                {submission.points}
              </td>
              <td className="px-6 py-4 text-sm text-muted-foreground">
                {submission.executionTime && (
                  <span className="font-mono">
                    {submission.executionTime}ms • {(submission.memory! / 1024).toFixed(1)}MB
                  </span>
                )}
                {!submission.executionTime && <span className="text-xs">—</span>}
              </td>
              <td className="px-6 py-4 text-sm text-muted-foreground">
                {getTimeAgo(submission.submittedAt)}
              </td>
              <td className="px-6 py-4 text-center">
                {onRejudgeClick && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onRejudgeClick(submission)}
                    className="gap-1"
                    title="Rejudge this submission"
                  >
                    <RotateCw className="w-4 h-4" />
                    Rejudge
                  </Button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {submissions.length === 0 && (
        <div className="p-8 text-center">
          <p className="text-muted-foreground">No submissions found</p>
        </div>
      )}
    </div>
  );
}
