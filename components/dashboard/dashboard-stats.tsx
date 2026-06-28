'use client';

import { useEffect, useState } from 'react';
import { ContestStats, ContestStatusValue } from '@/lib/types';
import { getContestStatus } from '@/lib/utils-contest';
import { Users, FileText, Trophy, TrendingUp, ListChecks, XCircle, Radio } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface DashboardStatsProps {
  stats: ContestStats;
}

const STATUS_BADGE_CLASS: Record<ContestStatusValue, string> = {
  Upcoming: 'bg-blue-500/20 text-blue-600 border-blue-500/30 dark:text-blue-400',
  Live: 'bg-green-500/20 text-green-600 border-green-500/30 dark:text-green-400',
  Ended: 'bg-gray-500/20 text-gray-600 border-gray-500/30 dark:text-gray-400',
};

export function DashboardStats({ stats }: DashboardStatsProps) {
  const [contestStatus, setContestStatus] = useState<ContestStatusValue>('Live');

  useEffect(() => {
    setContestStatus(getContestStatus());
    const interval = setInterval(() => setContestStatus(getContestStatus()), 30000);
    return () => clearInterval(interval);
  }, []);

  const statItems = [
    {
      label: 'Total Participants',
      value: stats.totalParticipants,
      icon: Users,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
    },
    {
      label: 'Total Problems',
      value: stats.totalProblems,
      icon: ListChecks,
      color: 'text-indigo-500',
      bgColor: 'bg-indigo-500/10',
    },
    {
      label: 'Total Submissions',
      value: stats.totalSubmissions,
      icon: FileText,
      color: 'text-green-500',
      bgColor: 'bg-green-500/10',
    },
    {
      label: 'Accepted Submissions',
      value: stats.acceptedSubmissions,
      subtext: stats.totalSubmissions > 0 ? `${Math.round((stats.acceptedSubmissions / stats.totalSubmissions) * 100)}% acceptance` : '0% acceptance',
      icon: Trophy,
      color: 'text-yellow-500',
      bgColor: 'bg-yellow-500/10',
    },
    {
      label: 'Rejected Submissions',
      value: stats.rejectedSubmissions,
      subtext: stats.totalSubmissions > 0 ? `${Math.round((stats.rejectedSubmissions / stats.totalSubmissions) * 100)}% rejected` : '0% rejected',
      icon: XCircle,
      color: 'text-red-500',
      bgColor: 'bg-red-500/10',
    },
    {
      label: 'Average Score',
      value: stats.avgPointsPerParticipant,
      subtext: `Max: ${stats.maxScore}`,
      icon: TrendingUp,
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card className="p-6 border border-border bg-card hover:bg-card/80 transition-colors">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm text-muted-foreground font-medium">Contest Status</p>
            <div className="mt-2" suppressHydrationWarning>
              <Badge variant="outline" className={`text-base font-bold px-3 py-1 ${STATUS_BADGE_CLASS[contestStatus]}`}>
                {contestStatus}
              </Badge>
            </div>
          </div>
          <div className="p-3 rounded-lg bg-primary/10">
            <Radio className="w-6 h-6 text-primary" />
          </div>
        </div>
      </Card>
      {statItems.map((item, index) => {
        const Icon = item.icon;
        return (
          <Card key={index} className="p-6 border border-border bg-card hover:bg-card/80 transition-colors">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-sm text-muted-foreground font-medium">{item.label}</p>
                <p className="text-3xl font-bold text-foreground mt-2" suppressHydrationWarning>{item.value.toLocaleString()}</p>
                {item.subtext && (
                  <p className="text-xs text-muted-foreground mt-2" suppressHydrationWarning>{item.subtext}</p>
                )}
              </div>
              <div className={`p-3 rounded-lg ${item.bgColor}`}>
                <Icon className={`w-6 h-6 ${item.color}`} />
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}