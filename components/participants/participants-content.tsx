'use client';

import { useState, useMemo } from 'react';
import { useContest } from '@/hooks/use-contest';
import { filterParticipants, sortParticipants, paginateArray, getTotalPages } from '@/lib/utils-contest';
import { exportParticipantsCSV } from '@/lib/csv-export';
import { FilterOptions } from '@/lib/types';
import { ParticipantsFilters } from './participants-filters';
import { ParticipantsTable } from './participants-table';
import { Pagination } from '@/components/ui/pagination';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, Download } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

const ITEMS_PER_PAGE = 20;

export function ParticipantsContent() {
  const { participants, isMounted } = useContest();
  const [sortBy, setSortBy] = useState<'rank' | 'points' | 'solved' | 'name' | 'penalty'>('rank');
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState<FilterOptions>({
    rankRange: [1, 9999],
    problemsSolvedRange: [0, 50],
    searchQuery: '',
  });

  const filteredParticipants = useMemo(() => {
    const filtered = filterParticipants(participants, filters);
    return sortParticipants(filtered, sortBy);
  }, [participants, filters, sortBy]);

  const totalPages = getTotalPages(filteredParticipants.length, ITEMS_PER_PAGE);
  const paginatedParticipants = paginateArray(filteredParticipants, currentPage, ITEMS_PER_PAGE);

  if (!isMounted) {
    return (
      <div className="p-8 space-y-6">
        <Skeleton className="h-48" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Users className="w-6 h-6 text-primary" />
          <div>
            <h2 className="text-2xl font-bold text-foreground">Participants</h2>
            <p className="text-sm text-muted-foreground">
              Showing {paginatedParticipants.length} of {filteredParticipants.length} participants
            </p>
          </div>
        </div>
        <Button
          onClick={() => exportParticipantsCSV(filteredParticipants)}
          variant="outline"
          size="sm"
          className="gap-2"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </Button>
      </div>

      {/* Filters */}
      <ParticipantsFilters filters={filters} onFiltersChange={setFilters} />

      {/* Participants Table */}
      <Card className="border border-border bg-card overflow-hidden">
        <ParticipantsTable
          participants={paginatedParticipants}
          sortBy={sortBy}
          onSortChange={setSortBy}
        />
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      )}
    </div>
  );
}
