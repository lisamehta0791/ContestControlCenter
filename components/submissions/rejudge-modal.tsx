'use client';

import { useState } from 'react';
import { Submission, Verdict } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';

interface RejudgeModalProps {
  submission: Submission | null;
  isOpen: boolean;
  onClose: () => void;
  onRejudge: (submissionId: string, newVerdict: Verdict, newPoints: number) => void;
}

const VERDICTS: Verdict[] = ['Accepted', 'Wrong Answer', 'Runtime Error', 'Time Limit Exceeded', 'Compilation Error'];

export function RejudgeModal({ submission, isOpen, onClose, onRejudge }: RejudgeModalProps) {
  const [selectedVerdict, setSelectedVerdict] = useState<Verdict>('Accepted');
  const [points, setPoints] = useState(0);

  if (!isOpen || !submission) return null;

  const handleRejudge = () => {
    onRejudge(submission.id, selectedVerdict, points);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <Card className="w-full max-w-md bg-card border border-border">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-foreground">Rejudge Submission</h3>
            <button
              onClick={onClose}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Submission Details */}
          <div className="space-y-3 mb-6 pb-6 border-b border-border">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Participant</p>
              <p className="text-sm font-medium text-foreground">{submission.participantName}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Problem</p>
              <p className="text-sm font-medium text-foreground">{submission.problemCode}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Original Verdict</p>
              <div className="mt-1">
                <Badge variant="outline">{submission.verdict}</Badge>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="space-y-4 mb-6">
            <div>
              <label className="text-sm font-medium text-foreground block mb-2">New Verdict</label>
              <select
                value={selectedVerdict}
                onChange={(e) => setSelectedVerdict(e.target.value as Verdict)}
                className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground text-sm"
              >
                {VERDICTS.map(v => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm font-medium text-foreground block mb-2">Points</label>
              <input
                type="number"
                min="0"
                max="100"
                value={points}
                onChange={(e) => setPoints(Number(e.target.value))}
                className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground text-sm"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <Button
              onClick={onClose}
              variant="outline"
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleRejudge}
              className="flex-1"
            >
              Rejudge
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
