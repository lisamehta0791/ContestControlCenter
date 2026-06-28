'use client';

import { Activity as ActivityType } from '@/lib/types';
import { Card } from '@/components/ui/card';
import { Zap, Trophy, Lock, Unlock, RotateCw, UserPlus, Send } from 'lucide-react';
import { getTimeAgo } from '@/lib/utils-contest';

interface RecentActivityProps {
  activities: ActivityType[];
}

function getActivityIcon(type: string) {
  switch (type) {
    case 'freeze':
      return <Lock className="w-4 h-4 text-destructive" />;
    case 'unfreeze':
      return <Unlock className="w-4 h-4 text-blue-600 dark:text-blue-400" />;
    case 'rejudge':
      return <RotateCw className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />;
    case 'problem_solved':
      return <Trophy className="w-4 h-4 text-green-600 dark:text-green-400" />;
    case 'participant_joined':
      return <UserPlus className="w-4 h-4 text-blue-500" />;
    case 'submission':
      return <Send className="w-4 h-4 text-muted-foreground" />;
    default:
      return <Zap className="w-4 h-4 text-primary" />;
  }
}

export function RecentActivity({ activities }: RecentActivityProps) {
  return (
    <Card className="p-6 border border-border bg-card">
      <div className="flex items-center gap-2 mb-6">
        <Zap className="w-5 h-5 text-primary" />
        <h3 className="text-lg font-bold text-foreground">Recent Activity</h3>
      </div>

      <div className="space-y-4">
        {activities.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">No recent activity</p>
        ) : (
          activities.map(activity => (
            <div key={activity.id} className="flex gap-3 pb-3 border-b border-border/50 last:border-0">
              <div className="shrink-0 mt-1">
                {getActivityIcon(activity.type)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground">
                  {activity.participantName}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {activity.description}
                  {activity.problemCode && (
                    <span className="ml-1 font-mono text-primary">({activity.problemCode})</span>
                  )}
                </p>
                <p className="text-xs text-muted-foreground/70 mt-1">
                  {getTimeAgo(activity.timestamp)}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}
