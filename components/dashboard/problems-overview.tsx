'use client';

import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getProblems } from '@/lib/mock-data';
import { getDifficultyColor } from '@/lib/utils-contest';
import { Activity } from 'lucide-react';

export function ProblemsOverview() {
  const problems = getProblems();

  return (
    <Card className="p-6 border border-border bg-card">
      <div className="flex items-center gap-2 mb-6">
        <Activity className="w-5 h-5 text-primary" />
        <h3 className="text-lg font-bold text-foreground">Problems Overview</h3>
      </div>

      <div className="space-y-3">
        {problems.map(problem => {
          const acceptanceRate = Math.round(
            (problem.successfulSubmissions / problem.totalSubmissions) * 100
          );

          return (
            <div
              key={problem.id}
              className="p-4 rounded-lg border border-border/50 bg-background/50 hover:border-border transition-colors"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-sm font-bold text-primary">{problem.code}</span>
                    <Badge
                      variant="outline"
                      className={`${getDifficultyColor(problem.difficulty)} border-current`}
                    >
                      {problem.difficulty}
                    </Badge>
                  </div>
                  <h4 className="font-medium text-foreground">{problem.name}</h4>
                </div>
                <div className="text-right">
                  <p className="text-sm font-mono text-primary">{problem.pointsFullScore} pts</p>
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <div>
                  <span className="font-mono">{problem.successfulSubmissions}</span>
                  <span> / {problem.totalSubmissions} AC</span>
                </div>
                <div>
                  <span className="inline-block w-24 h-1.5 bg-border rounded-full overflow-hidden">
                    <span
                      className="block h-full bg-green-500 transition-all"
                      style={{ width: `${acceptanceRate}%` }}
                    />
                  </span>
                </div>
                <div className="font-mono font-medium text-foreground">{acceptanceRate}%</div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
