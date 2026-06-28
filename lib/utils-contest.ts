import { Participant, Submission, FilterOptions, SubmissionFilters, Problem, ContestStatusValue } from './types';
import { CONTEST_START_TIME, CONTEST_END_TIME, PENALTY_PER_WRONG_ATTEMPT_MINUTES } from './constants';

/**
 * ICPC-style penalty: for every problem the participant solved, count the wrong
 * attempts made on that problem before the first Accepted submission (20 min each),
 * plus the minutes elapsed from contest start to that Accepted submission.
 * Unsolved problems contribute no penalty.
 */
function calculatePenaltyTime(participantSubmissions: Submission[]): number {
  const byProblem = new Map<string, Submission[]>();
  participantSubmissions.forEach(sub => {
    const list = byProblem.get(sub.problemId) ?? [];
    list.push(sub);
    byProblem.set(sub.problemId, list);
  });

  let totalPenalty = 0;
  byProblem.forEach(subsForProblem => {
    const sorted = [...subsForProblem].sort((a, b) => a.submittedAt.getTime() - b.submittedAt.getTime());
    const acceptedIndex = sorted.findIndex(s => s.verdict === 'Accepted');
    if (acceptedIndex === -1) return;

    const wrongAttempts = acceptedIndex;
    const acceptedSubmission = sorted[acceptedIndex];
    const minutesFromStart = Math.max(
      0,
      Math.round((acceptedSubmission.submittedAt.getTime() - CONTEST_START_TIME.getTime()) / 60000)
    );

    totalPenalty += wrongAttempts * PENALTY_PER_WRONG_ATTEMPT_MINUTES + minutesFromStart;
  });

  return totalPenalty;
}

/**
 * Calculate participant stats from submissions (CRITICAL for deterministic leaderboard).
 * Derives rank, points, and problems solved from actual submission data.
 */
export function calculateParticipantStats(
  participantId: string,
  participantName: string,
  institution: string,
  country: string,
  submissions: Submission[],
  problems: Problem[]
): Partial<Participant> {
  // Filter submissions for this participant
  const participantSubmissions = submissions.filter(s => s.participantId === participantId);

  // Group by problem and get best verdict (Accepted > partial > failed)
  const bestSubmissionByProblem = new Map<string, Submission>();

  participantSubmissions.forEach(sub => {
    const existing = bestSubmissionByProblem.get(sub.problemId);
    if (!existing) {
      bestSubmissionByProblem.set(sub.problemId, sub);
    } else {
      // Keep submission with higher points (represents best attempt)
      if (sub.points > existing.points) {
        bestSubmissionByProblem.set(sub.problemId, sub);
      }
    }
  });

  // Calculate total points and problems solved
  const totalPoints = Array.from(bestSubmissionByProblem.values()).reduce(
    (sum, sub) => sum + sub.points,
    0
  );
  const problemsSolved = Array.from(bestSubmissionByProblem.values()).filter(
    sub => sub.verdict === 'Accepted'
  ).length;

  // Get last submission time
  const lastSubmissionTime =
    participantSubmissions.length > 0
      ? participantSubmissions.reduce((latest, sub) =>
          sub.submittedAt.getTime() > latest.getTime() ? sub.submittedAt : latest,
          participantSubmissions[0].submittedAt
        )
      : new Date(0);

  return {
    id: participantId,
    name: participantName,
    institution,
    country,
    problemsSolved,
    totalPoints,
    penaltyTime: calculatePenaltyTime(participantSubmissions),
    lastSubmissionTime,
    submissions: participantSubmissions,
  };
}

/**
 * Recalculate leaderboard rankings from all submissions.
 * This is the SOURCE OF TRUTH—use this instead of mutating participant ranks.
 * Ranking rule (per spec): more problems solved ranks higher; ties broken by
 * lower penalty time, then by total points as a final tiebreaker.
 */
export function recalculateLeaderboard(
  participants: Participant[],
  submissions: Submission[],
  problems: Problem[]
): Participant[] {
  // Calculate stats for all participants
  const updatedParticipants = participants.map(p => ({
    ...p,
    ...calculateParticipantStats(p.id, p.name, p.institution, p.country, submissions, problems),
  }));

  const sorted = [...updatedParticipants].sort((a, b) => {
    if (b.problemsSolved !== a.problemsSolved) {
      return b.problemsSolved - a.problemsSolved;
    }
    if (a.penaltyTime !== b.penaltyTime) {
      return a.penaltyTime - b.penaltyTime;
    }
    return b.totalPoints - a.totalPoints;
  });

  // Assign ranks
  return sorted.map((p, index) => ({
    ...p,
    rank: index + 1,
  }));
}

export function getContestStatus(now: Date = new Date()): ContestStatusValue {
  if (now.getTime() < CONTEST_START_TIME.getTime()) return 'Upcoming';
  if (now.getTime() > CONTEST_END_TIME.getTime()) return 'Ended';
  return 'Live';
}

export function formatPenalty(minutes: number): string {
  if (minutes <= 0) return '0 min';
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return hours > 0 ? `${hours}h ${mins}m` : `${mins} min`;
}

export function formatCountdown(targetMs: number): string {
  const totalSeconds = Math.max(0, Math.floor(targetMs / 1000));
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return [h, m, s].map(v => v.toString().padStart(2, '0')).join(':');
}

export function filterParticipants(
  participants: Participant[],
  filters: FilterOptions
): Participant[] {
  return participants.filter(p => {
    // Rank filter
    if (p.rank < filters.rankRange[0] || p.rank > filters.rankRange[1]) {
      return false;
    }

    // Problems solved filter
    if (
      p.problemsSolved < filters.problemsSolvedRange[0] ||
      p.problemsSolved > filters.problemsSolvedRange[1]
    ) {
      return false;
    }

    // Institution filter
    if (filters.institution && p.institution !== filters.institution) {
      return false;
    }

    // Country filter
    if (filters.country && p.country !== filters.country) {
      return false;
    }

    // Search query
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      const matches =
        p.name.toLowerCase().includes(query) ||
        p.institution.toLowerCase().includes(query) ||
        p.country.toLowerCase().includes(query);
      if (!matches) return false;
    }

    return true;
  });
}

export function filterSubmissions(
  submissions: Submission[],
  filters: SubmissionFilters
): Submission[] {
  return submissions.filter(s => {
    // Verdict filter
    if (filters.verdict && s.verdict !== filters.verdict) {
      return false;
    }

    // Problem filter
    if (filters.problemId && s.problemId !== filters.problemId) {
      return false;
    }

    // Participant filter
    if (filters.participantId && s.participantId !== filters.participantId) {
      return false;
    }

    // Search query
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      const matches =
        s.participantName.toLowerCase().includes(query) ||
        s.problemCode.toLowerCase().includes(query) ||
        s.verdict.toLowerCase().includes(query);
      if (!matches) return false;
    }

    return true;
  });
}

export function sortParticipants(
  participants: Participant[],
  sortBy: 'rank' | 'points' | 'solved' | 'name' | 'penalty'
): Participant[] {
  const sorted = [...participants];

  switch (sortBy) {
    case 'rank':
      return sorted.sort((a, b) => a.rank - b.rank);
    case 'points':
      return sorted.sort((a, b) => b.totalPoints - a.totalPoints);
    case 'solved':
      return sorted.sort((a, b) => b.problemsSolved - a.problemsSolved);
    case 'name':
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    case 'penalty':
      return sorted.sort((a, b) => a.penaltyTime - b.penaltyTime);
    default:
      return sorted;
  }
}

export function sortSubmissions(
  submissions: Submission[],
  sortBy: 'time' | 'points' | 'verdict'
): Submission[] {
  const sorted = [...submissions];

  switch (sortBy) {
    case 'time':
      return sorted.sort((a, b) => b.submittedAt.getTime() - a.submittedAt.getTime());
    case 'points':
      return sorted.sort((a, b) => b.points - a.points);
    case 'verdict':
      return sorted.sort((a, b) => a.verdict.localeCompare(b.verdict));
    default:
      return sorted;
  }
}

export function paginateArray<T>(arr: T[], page: number, pageSize: number): T[] {
  const startIndex = (page - 1) * pageSize;
  return arr.slice(startIndex, startIndex + pageSize);
}

export function getTotalPages(itemCount: number, pageSize: number): number {
  return Math.ceil(itemCount / pageSize);
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatTime(date: Date): string {
  return new Intl.DateTimeFormat('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(date);
}

export function getTimeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);

  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 2592000) return `${Math.floor(seconds / 86400)}d ago`;

  return formatDate(date);
}

export function getVerdictColor(verdict: string): string {
  switch (verdict) {
    case 'Accepted':
      return 'text-green-600 bg-green-50 dark:text-green-400 dark:bg-green-900/20';
    case 'Wrong Answer':
      return 'text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-900/20';
    case 'Runtime Error':
      return 'text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-900/20';
    case 'Time Limit Exceeded':
      return 'text-orange-600 bg-orange-50 dark:text-orange-400 dark:bg-orange-900/20';
    case 'Compilation Error':
      return 'text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-900/20';
    case 'Running':
      return 'text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-900/20';
    case 'Pending':
      return 'text-yellow-600 bg-yellow-50 dark:text-yellow-400 dark:bg-yellow-900/20';
    default:
      return 'text-gray-600 bg-gray-50 dark:text-gray-400 dark:bg-gray-900/20';
  }
}

export function getVerdictBadgeColor(verdict: string): 'default' | 'secondary' | 'destructive' | 'outline' {
  switch (verdict) {
    case 'Accepted':
      return 'default';
    case 'Wrong Answer':
    case 'Runtime Error':
    case 'Compilation Error':
      return 'destructive';
    case 'Time Limit Exceeded':
      return 'secondary';
    case 'Running':
    case 'Pending':
      return 'outline';
    default:
      return 'default';
  }
}

export function getDifficultyColor(difficulty: string): string {
  switch (difficulty) {
    case 'Easy':
      return 'text-green-600 dark:text-green-400';
    case 'Medium':
      return 'text-yellow-600 dark:text-yellow-400';
    case 'Hard':
      return 'text-red-600 dark:text-red-400';
    default:
      return 'text-gray-600 dark:text-gray-400';
  }
}
