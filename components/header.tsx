'use client';

import { Clock, Moon, Sun } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useTheme } from '@/hooks/use-theme';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CONTEST_START_TIME, CONTEST_END_TIME } from '@/lib/constants';
import { getContestStatus, formatCountdown } from '@/lib/utils-contest';
import { ContestStatusValue } from '@/lib/types';

interface HeaderProps {
  contestName?: string;
  showCountdown?: boolean;
}

const STATUS_BADGE_CLASS: Record<ContestStatusValue, string> = {
  Upcoming: 'bg-blue-500/20 text-blue-600 border-blue-500/30 dark:text-blue-400',
  Live: 'bg-green-500/20 text-green-600 border-green-500/30 dark:text-green-400',
  Ended: 'bg-gray-500/20 text-gray-600 border-gray-500/30 dark:text-gray-400',
};

export function Header({ contestName = 'CodeChef Round 123', showCountdown = true }: HeaderProps) {
  const [isMounted, setIsMounted] = useState(false);
  const [status, setStatus] = useState<ContestStatusValue>('Live');
  const [countdownLabel, setCountdownLabel] = useState('');
  const [countdown, setCountdown] = useState('00:00:00');
  const theme = useTheme();

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const currentStatus = getContestStatus(now);
      setStatus(currentStatus);

      if (currentStatus === 'Upcoming') {
        setCountdownLabel('Starts in');
        setCountdown(formatCountdown(CONTEST_START_TIME.getTime() - now.getTime()));
      } else if (currentStatus === 'Live') {
        setCountdownLabel('Ends in');
        setCountdown(formatCountdown(CONTEST_END_TIME.getTime() - now.getTime()));
      } else {
        setCountdownLabel('Contest');
        setCountdown('Ended');
      }
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="border-b border-border bg-card">
      <div className="px-8 py-4 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">{contestName}</h2>
          <p className="text-sm text-muted-foreground">Live Contest Monitoring</p>
        </div>

        <div className="flex items-center gap-4">
          <Badge variant="outline" className={`px-3 py-1.5 text-sm font-semibold ${STATUS_BADGE_CLASS[status]}`} suppressHydrationWarning>
            {status}
          </Badge>

          {showCountdown && (
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-accent">
              <Clock className="w-4 h-4 text-accent-foreground" />
              <div>
                <p className="text-xs text-accent-foreground/70" suppressHydrationWarning>{countdownLabel}</p>
                <p className="text-sm font-mono font-semibold text-accent-foreground" suppressHydrationWarning>
                  {countdown}
                </p>
              </div>
            </div>
          )}

          {isMounted && (
            <Button
              onClick={theme.toggleTheme}
              variant="ghost"
              size="icon"
              title={theme.isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme.isDark ? (
                <Sun className="w-5 h-5" />
              ) : (
                <Moon className="w-5 h-5" />
              )}
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
