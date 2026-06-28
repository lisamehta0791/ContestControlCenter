'use client';

import { Participant } from '@/lib/types';
import { Medal, Trophy } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { formatPenalty } from '@/lib/utils-contest';

interface LeaderboardPodiumProps {
  participants: Participant[];
}

export function LeaderboardPodium({ participants }: LeaderboardPodiumProps) {
  const getMedalIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="w-8 h-8 text-yellow-500" />;
      case 2:
        return <Medal className="w-8 h-8 text-gray-400" />;
      case 3:
        return <Medal className="w-8 h-8 text-orange-600" />;
      default:
        return null;
    }
  };

  const getMedalColors = (rank: number) => {
    switch (rank) {
      case 1:
        return {
          bg: 'bg-yellow-500/10 border-yellow-500/30',
          text: 'text-yellow-600 dark:text-yellow-400',
          badge: 'bg-yellow-500 text-white',
        };
      case 2:
        return {
          bg: 'bg-gray-400/10 border-gray-400/30',
          text: 'text-gray-600 dark:text-gray-400',
          badge: 'bg-gray-400 text-white',
        };
      case 3:
        return {
          bg: 'bg-orange-600/10 border-orange-600/30',
          text: 'text-orange-700 dark:text-orange-400',
          badge: 'bg-orange-600 text-white',
        };
      default:
        return {
          bg: 'bg-primary/10 border-primary/30',
          text: 'text-primary',
          badge: 'bg-primary text-primary-foreground',
        };
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {participants.map((participant, idx) => {
        const colors = getMedalColors(idx + 1);
        return (
          <Card
            key={participant.id}
            className={`p-6 border ${colors.bg} text-center transform transition-all hover:scale-105`}
          >
            <div className="flex justify-center mb-4">{getMedalIcon(idx + 1)}</div>

            <div className={`inline-block px-3 py-1 rounded-full ${colors.badge} text-sm font-bold mb-3`}>
              #{idx + 1}
            </div>

            <h3 className="text-lg font-bold text-foreground mb-2">{participant.name}</h3>

            <p className="text-xs text-muted-foreground mb-4">
              {participant.institution}
            </p>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Total Points:</span>
                <span className={`font-mono font-bold ${colors.text}`}>
                  {participant.totalPoints}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Problems Solved:</span>
                <span className="font-mono font-bold text-green-500">
                  {participant.problemsSolved}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Penalty Time:</span>
                <span className="font-mono font-bold text-foreground">
                  {formatPenalty(participant.penaltyTime)}
                </span>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
