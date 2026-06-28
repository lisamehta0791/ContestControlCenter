'use client';

import { useState, useMemo } from 'react';
import { useContest } from '@/hooks/use-contest';
import { filterSubmissions, sortSubmissions, paginateArray, getTotalPages } from '@/lib/utils-contest';
import { exportSubmissionsCSV } from '@/lib/csv-export';
import { SubmissionFilters, Submission } from '@/lib/types';
import { SubmissionsFilters } from './submissions-filters';
import { SubmissionsTable } from './submissions-table';
import { RejudgeModal } from './rejudge-modal';
import { Pagination } from '@/components/ui/pagination';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Download, RotateCcw } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

const ITEMS_PER_PAGE = 25;

export function SubmissionsContent() {
  const { submissions, participants, rejudgeSubmission, undoLastRejudge, rejudgeHistory, isMounted } = useContest();
  const [sortBy, setSortBy] = useState<'time' | 'points' | 'verdict'>('time');
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState<SubmissionFilters>({
    searchQuery: '',
  });
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
  const [showRejudgeModal, setShowRejudgeModal] = useState(false);

  const filteredSubmissions = useMemo(() => {
    const filtered = filterSubmissions(submissions, filters);
    return sortSubmissions(filtered, sortBy);
  }, [submissions, filters, sortBy]);

  const totalPages = getTotalPages(filteredSubmissions.length, ITEMS_PER_PAGE);
  const paginatedSubmissions = paginateArray(filteredSubmissions, currentPage, ITEMS_PER_PAGE);

  if (!isMounted) {
    return (
      <div className="p-8 space-y-6">
        <Skeleton className="h-32" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <FileText className="w-6 h-6 text-primary" />
          <div>
            <h2 className="text-2xl font-bold text-foreground">Submissions</h2>
            <p className="text-sm text-muted-foreground">
              Showing {paginatedSubmissions.length} of {filteredSubmissions.length} submissions
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {rejudgeHistory.length > 0 && (
            <Button
              onClick={undoLastRejudge}
              variant="outline"
              size="sm"
              className="gap-2"
              title="Undo the last rejudge action"
            >
              <RotateCcw className="w-4 h-4" />
              Undo Rejudge
            </Button>
          )}
          <Button
            onClick={() => exportSubmissionsCSV(filteredSubmissions)}
            variant="outline"
            size="sm"
            className="gap-2"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Filters */}
      <SubmissionsFilters filters={filters} onFiltersChange={setFilters} participants={participants} />

      {/* Submissions Table */}
      <Card className="border border-border bg-card overflow-hidden">
        <SubmissionsTable
          submissions={paginatedSubmissions}
          sortBy={sortBy}
          onSortChange={setSortBy}
          onRejudgeClick={(submission) => {
            setSelectedSubmission(submission);
            setShowRejudgeModal(true);
          }}
        />
      </Card>

      {/* Rejudge Modal */}
      <RejudgeModal
        submission={selectedSubmission}
        isOpen={showRejudgeModal}
        onClose={() => {
          setShowRejudgeModal(false);
          setSelectedSubmission(null);
        }}
        onRejudge={(submissionId, newVerdict, newPoints) => {
          rejudgeSubmission(submissionId, newVerdict, newPoints);
          setShowRejudgeModal(false);
          setSelectedSubmission(null);
        }}
      />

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