// Contest types
export interface Problem {
  id: string;
  code: string;
  name: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  pointsFullScore: number;
  pointsPartialScore: number;
  successfulSubmissions: number;
  totalSubmissions: number;
}

export type Verdict = 'Accepted' | 'Wrong Answer' | 'Runtime Error' | 'Time Limit Exceeded' | 'Compilation Error' | 'Running' | 'Pending';

export type Language = 'C++17' | 'Java' | 'Python 3' | 'JavaScript' | 'C' | 'Go' | 'Rust';

export type ParticipantStatus = 'Active' | 'Disqualified';

export interface Submission {
  id: string;
  participantId: string;
  participantName: string;
  problemId: string;
  problemCode: string;
  verdict: Verdict;
  points: number;
  language: Language;
  submittedAt: Date;
  executionTime?: number;
  memory?: number;
  isFrozen?: boolean;
  originalVerdict?: Verdict;
  originalPoints?: number;
  rejudgedAt?: Date;
}

export interface Participant {
  id: string;
  name: string;
  institution: string;
  country: string;
  problemsSolved: number;
  totalPoints: number;
  penaltyTime: number; // minutes, ICPC-style: 20 min per wrong attempt on a solved problem + minutes-from-contest-start of the accepted submission
  status: ParticipantStatus;
  lastSubmissionTime: Date;
  rank: number;
  submissions: Submission[];
}

export interface ContestStats {
  totalParticipants: number;
  totalProblems: number;
  totalSubmissions: number;
  acceptedSubmissions: number;
  rejectedSubmissions: number;
  avgPointsPerParticipant: number;
  maxScore: number;
}

export type ContestStatusValue = 'Upcoming' | 'Live' | 'Ended';

export interface Activity {
  id: string;
  type: 'submission' | 'problem_solved' | 'freeze' | 'unfreeze' | 'rejudge' | 'participant_joined';
  participantName: string;
  description: string;
  timestamp: Date;
  problemCode?: string;
}

export interface ContestMode {
  isFrozen: boolean;
  frozenAt?: Date;
  frozenLeaderboardSnapshot?: Participant[]; // Snapshot of leaderboard when frozen
}

// Filter types
export interface FilterOptions {
  rankRange: [number, number];
  problemsSolvedRange: [number, number];
  institution?: string;
  country?: string;
  searchQuery: string;
}

export interface SubmissionFilters {
  verdict?: Verdict;
  problemId?: string;
  participantId?: string;
  searchQuery: string;
}

export interface RejudgeHistory {
  submissionId: string;
  originalVerdict: Verdict;
  originalPoints: number;
  newVerdict: Verdict;
  newPoints: number;
  timestamp: Date;
}
