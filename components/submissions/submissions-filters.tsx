'use client';

import { useState } from 'react';
import { SubmissionFilters, Verdict, Participant } from '@/lib/types';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Filter, X } from 'lucide-react';
import { getProblems } from '@/lib/mock-data';

interface SubmissionsFiltersProps {
  filters: SubmissionFilters;
  onFiltersChange: (filters: SubmissionFilters) => void;
  participants: Participant[];
}

const VERDICTS: Verdict[] = [
  'Accepted',
  'Wrong Answer',
  'Runtime Error',
  'Time Limit Exceeded',
  'Compilation Error',
  'Running',
  'Pending',
];

export function SubmissionsFilters({ filters, onFiltersChange, participants }: SubmissionsFiltersProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const problems = getProblems();

  const handleVerdictChange = (value: string | null) => {
    onFiltersChange({
      ...filters,
      verdict: !value || value === 'all' ? undefined : (value as Verdict),
    });
  };

  const handleProblemChange = (value: string | null) => {
    onFiltersChange({
      ...filters,
      problemId: !value || value === 'all' ? undefined : value,
    });
  };

  const handleParticipantChange = (value: string | null) => {
    onFiltersChange({
      ...filters,
      participantId: !value || value === 'all' ? undefined : value,
    });
  };

  const handleSearchChange = (value: string) => {
    onFiltersChange({
      ...filters,
      searchQuery: value,
    });
  };

  const hasActiveFilters =
    filters.verdict ||
    filters.problemId ||
    filters.participantId ||
    filters.searchQuery;

  const handleReset = () => {
    onFiltersChange({
      searchQuery: '',
    });
  };

  return (
    <Card className="p-6 border border-border bg-card">
      {/* Search Bar */}
      <div className="mb-4">
        <Input
          placeholder="Search by participant, problem, or verdict..."
          value={filters.searchQuery}
          onChange={e => handleSearchChange(e.target.value)}
          className="w-full"
        />
      </div>

      {/* Filter Toggle */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-2 text-sm font-medium text-foreground hover:text-primary transition-colors mb-4"
      >
        <Filter className="w-4 h-4" />
        {isExpanded ? 'Hide Filters' : 'Show Filters'}
        {hasActiveFilters && (
          <span className="ml-auto px-2 py-1 rounded-full bg-primary/20 text-primary text-xs font-bold">
            Active
          </span>
        )}
      </button>

      {/* Filter Options */}
      {isExpanded && (
        <div className="space-y-4 pt-4 border-t border-border">
          {/* Verdict */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Verdict</label>
            <Select value={filters.verdict || 'all'} onValueChange={handleVerdictChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select verdict..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Verdicts</SelectItem>
                {VERDICTS.map(verdict => (
                  <SelectItem key={verdict} value={verdict}>
                    {verdict}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Problem */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Problem</label>
            <Select value={filters.problemId || 'all'} onValueChange={handleProblemChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select problem..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Problems</SelectItem>
                {problems.map(problem => (
                  <SelectItem key={problem.id} value={problem.id}>
                    {problem.code} - {problem.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Participant */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Participant</label>
            <Select value={filters.participantId || 'all'} onValueChange={handleParticipantChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select participant..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Participants</SelectItem>
                {participants.map(participant => (
                  <SelectItem key={participant.id} value={participant.id}>
                    {participant.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Reset Button */}
          {hasActiveFilters && (
            <Button onClick={handleReset} variant="outline" className="w-full">
              <X className="w-4 h-4 mr-2" />
              Reset Filters
            </Button>
          )}
        </div>
      )}
    </Card>
  );
}
