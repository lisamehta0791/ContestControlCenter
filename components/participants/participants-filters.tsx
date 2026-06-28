'use client';

import { useState } from 'react';
import { FilterOptions } from '@/lib/types';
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
import { INSTITUTIONS, COUNTRIES } from '@/lib/constants';

interface ParticipantsFiltersProps {
  filters: FilterOptions;
  onFiltersChange: (filters: FilterOptions) => void;
}

export function ParticipantsFilters({ filters, onFiltersChange }: ParticipantsFiltersProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleRankChange = (min: string, max: string) => {
    onFiltersChange({
      ...filters,
      rankRange: [parseInt(min) || 1, parseInt(max) || 9999],
    });
  };

  const handleProblemsChange = (min: string, max: string) => {
    onFiltersChange({
      ...filters,
      problemsSolvedRange: [parseInt(min) || 0, parseInt(max) || 50],
    });
  };

  const handleInstitutionChange = (value: string | null) => {
    onFiltersChange({
      ...filters,
      institution: !value || value === 'all' ? undefined : value,
    });
  };

  const handleCountryChange = (value: string | null) => {
    onFiltersChange({
      ...filters,
      country: !value || value === 'all' ? undefined : value,
    });
  };

  const handleSearchChange = (value: string) => {
    onFiltersChange({
      ...filters,
      searchQuery: value,
    });
  };

  const hasActiveFilters =
    filters.institution ||
    filters.country ||
    filters.searchQuery ||
    filters.rankRange[0] > 1 ||
    filters.rankRange[1] < 9999 ||
    filters.problemsSolvedRange[0] > 0 ||
    filters.problemsSolvedRange[1] < 50;

  const handleReset = () => {
    onFiltersChange({
      rankRange: [1, 9999],
      problemsSolvedRange: [0, 50],
      searchQuery: '',
    });
  };

  return (
    <Card className="p-6 border border-border bg-card">
      {/* Search Bar */}
      <div className="mb-4">
        <Input
          placeholder="Search by name, institution, or country..."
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
          {/* Rank Range */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Rank Range</label>
            <div className="flex gap-2">
              <Input
                type="number"
                placeholder="Min"
                value={filters.rankRange[0]}
                onChange={e => handleRankChange(e.target.value, filters.rankRange[1].toString())}
                className="w-1/2"
                min={1}
              />
              <Input
                type="number"
                placeholder="Max"
                value={filters.rankRange[1]}
                onChange={e => handleRankChange(filters.rankRange[0].toString(), e.target.value)}
                className="w-1/2"
              />
            </div>
          </div>

          {/* Problems Solved Range */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Problems Solved
            </label>
            <div className="flex gap-2">
              <Input
                type="number"
                placeholder="Min"
                value={filters.problemsSolvedRange[0]}
                onChange={e =>
                  handleProblemsChange(e.target.value, filters.problemsSolvedRange[1].toString())
                }
                className="w-1/2"
                min={0}
              />
              <Input
                type="number"
                placeholder="Max"
                value={filters.problemsSolvedRange[1]}
                onChange={e =>
                  handleProblemsChange(filters.problemsSolvedRange[0].toString(), e.target.value)
                }
                className="w-1/2"
              />
            </div>
          </div>

          {/* Institution */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Institution</label>
            <Select value={filters.institution || 'all'} onValueChange={handleInstitutionChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select institution..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Institutions</SelectItem>
                {INSTITUTIONS.map(institution => (
                  <SelectItem key={institution} value={institution}>
                    {institution}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Country */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Country</label>
            <Select value={filters.country || 'all'} onValueChange={handleCountryChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select country..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Countries</SelectItem>
                {COUNTRIES.map(country => (
                  <SelectItem key={country} value={country}>
                    {country}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Reset Button */}
          {hasActiveFilters && (
            <Button
              onClick={handleReset}
              variant="outline"
              className="w-full"
            >
              <X className="w-4 h-4 mr-2" />
              Reset Filters
            </Button>
          )}
        </div>
      )}
    </Card>
  );
}
