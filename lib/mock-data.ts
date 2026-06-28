import { Problem, Participant, Submission, Verdict, ContestStats, Activity } from './types';
import { LANGUAGES, CONTEST_START_TIME } from './constants';

const PROBLEMS: Problem[] = [
  {
    id: '1',
    code: 'EASY1',
    name: 'Hello World',
    difficulty: 'Easy',
    pointsFullScore: 10,
    pointsPartialScore: 5,
    successfulSubmissions: 1250,
    totalSubmissions: 1500,
  },
  {
    id: '2',
    code: 'EASY2',
    name: 'Sum of Array',
    difficulty: 'Easy',
    pointsFullScore: 10,
    pointsPartialScore: 5,
    successfulSubmissions: 1100,
    totalSubmissions: 1400,
  },
  {
    id: '3',
    code: 'MED1',
    name: 'Longest Substring',
    difficulty: 'Medium',
    pointsFullScore: 25,
    pointsPartialScore: 15,
    successfulSubmissions: 650,
    totalSubmissions: 1200,
  },
  {
    id: '4',
    code: 'MED2',
    name: 'Binary Tree Traversal',
    difficulty: 'Medium',
    pointsFullScore: 25,
    pointsPartialScore: 15,
    successfulSubmissions: 580,
    totalSubmissions: 1100,
  },
  {
    id: '5',
    code: 'HARD1',
    name: 'Advanced DP Problem',
    difficulty: 'Hard',
    pointsFullScore: 50,
    pointsPartialScore: 30,
    successfulSubmissions: 120,
    totalSubmissions: 800,
  },
  {
    id: '6',
    code: 'HARD2',
    name: 'Graph Algorithms',
    difficulty: 'Hard',
    pointsFullScore: 50,
    pointsPartialScore: 30,
    successfulSubmissions: 95,
    totalSubmissions: 700,
  },
  {
    id: '7',
    code: 'HARD3',
    name: 'String Matching',
    difficulty: 'Hard',
    pointsFullScore: 50,
    pointsPartialScore: 30,
    successfulSubmissions: 110,
    totalSubmissions: 750,
  },
  {
    id: '8',
    code: 'MED3',
    name: 'Stack & Queue',
    difficulty: 'Medium',
    pointsFullScore: 25,
    pointsPartialScore: 15,
    successfulSubmissions: 720,
    totalSubmissions: 1050,
  },
  {
    id: '9',
    code: 'EASY3',
    name: 'Simple Math',
    difficulty: 'Easy',
    pointsFullScore: 10,
    pointsPartialScore: 5,
    successfulSubmissions: 1300,
    totalSubmissions: 1450,
  },
  {
    id: '10',
    code: 'MED4',
    name: 'Sorting & Searching',
    difficulty: 'Medium',
    pointsFullScore: 25,
    pointsPartialScore: 15,
    successfulSubmissions: 850,
    totalSubmissions: 1250,
  },
];

const INSTITUTIONS = [
  'IIT Delhi',
  'IIT Bombay',
  'VIT Vellore',
  'BITS Pilani',
  'NIT Trichy',
  'Delhi University',
  'MIT',
  'Stanford',
  'Harvard',
  'CMU',
  'UC Berkeley',
  'Caltech',
];

const COUNTRIES = ['India', 'USA', 'UK', 'Canada', 'Australia', 'Germany', 'France', 'Japan', 'China', 'Singapore'];

const VERDICTS: Verdict[] = ['Accepted', 'Wrong Answer', 'Runtime Error', 'Time Limit Exceeded', 'Compilation Error', 'Running', 'Pending'];

const FIRST_NAMES = [
  'Aarav', 'Ananya', 'Arjun', 'Bhavna', 'Chetan', 'Disha', 'Ekansh', 'Fiona', 'Gaurav', 'Harsh',
  'Isha', 'Jatin', 'Karan', 'Lata', 'Manish', 'Neha', 'Omkar', 'Priya', 'Queenie', 'Rohan',
  'Sakshi', 'Tanvi', 'Uma', 'Varun', 'Wina', 'Yash', 'Zara', 'Aditya', 'Bhavesh', 'Chintan',
];

const LAST_NAMES = [
  'Singh', 'Kumar', 'Sharma', 'Patel', 'Desai', 'Verma', 'Agarwal', 'Reddy', 'Gupta', 'Mishra',
  'Joshi', 'Nair', 'Menon', 'Rao', 'Iyer', 'Bhat', 'Yadav', 'Saxena', 'Chopra', 'Roy',
];

function getRandomElement<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getRandomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateParticipantName(): string {
  return `${getRandomElement(FIRST_NAMES)} ${getRandomElement(LAST_NAMES)}`;
}

function generateSubmissions(participantId: string, participantName: string, count: number): Submission[] {
  const submissions: Submission[] = [];
  const solvedProblems = new Set<string>();
  
  for (let i = 0; i < count; i++) {
    const problem = getRandomElement(PROBLEMS);
    
    // Higher chance of Accepted if not already solved, to create variety
    let verdict: Verdict;
    if (!solvedProblems.has(problem.id) && Math.random() < 0.6) {
      verdict = 'Accepted';
      solvedProblems.add(problem.id);
    } else {
      verdict = getRandomElement(VERDICTS.filter(v => v !== 'Accepted'));
    }
    
    let points = 0;
    if (verdict === 'Accepted') {
      points = problem.pointsFullScore;
    } else if (verdict === 'Wrong Answer' || verdict === 'Runtime Error') {
      points = problem.pointsPartialScore;
    }

    submissions.push({
      id: `${participantId}-sub-${i}`,
      participantId,
      participantName,
      problemId: problem.id,
      problemCode: problem.code,
      verdict,
      points,
      language: getRandomElement(LANGUAGES),
      submittedAt: new Date(
        Math.max(CONTEST_START_TIME.getTime(), Date.now() - getRandomInt(100000, 3600000))
      ),
      executionTime: verdict === 'Accepted' ? getRandomInt(10, 500) : undefined,
      memory: verdict === 'Accepted' ? getRandomInt(1024, 10240) : undefined,
      isFrozen: false,
    });
  }
  return submissions;
}

export function generateMockParticipants(count: number = 120): Participant[] {
  const participants: Participant[] = [];
  for (let i = 1; i <= count; i++) {
    const submissions = generateSubmissions(`p${i}`, generateParticipantName(), getRandomInt(10, 50));
    const problemsSolved = submissions.filter(s => s.verdict === 'Accepted').length;
    const totalPoints = submissions.reduce((sum, s) => sum + s.points, 0);

    participants.push({
      id: `p${i}`,
      name: submissions[0].participantName,
      institution: getRandomElement(INSTITUTIONS),
      country: getRandomElement(COUNTRIES),
      problemsSolved,
      totalPoints,
      penaltyTime: 0, // recalculated from submissions immediately on load via recalculateLeaderboard
      status: Math.random() < 0.03 ? 'Disqualified' : 'Active',
      lastSubmissionTime: submissions[submissions.length - 1].submittedAt,
      rank: i,
      submissions,
    });
  }

  return participants;
}

export function getAllSubmissions(participants: Participant[]): Submission[] {
  return participants.flatMap(p => p.submissions);
}

const REJECTED_VERDICTS: Verdict[] = ['Wrong Answer', 'Runtime Error', 'Time Limit Exceeded', 'Compilation Error'];

export function getContestStats(participants: Participant[]): ContestStats {
  const allSubmissions = getAllSubmissions(participants);
  const acceptedSubmissions = allSubmissions.filter(s => s.verdict === 'Accepted').length;
  const rejectedSubmissions = allSubmissions.filter(s => REJECTED_VERDICTS.includes(s.verdict)).length;
  const maxScore = participants.length > 0 ? Math.max(...participants.map(p => p.totalPoints)) : 0;
  const avgPoints = participants.length > 0
    ? participants.reduce((sum, p) => sum + p.totalPoints, 0) / participants.length
    : 0;

  return {
    totalParticipants: participants.length,
    totalProblems: PROBLEMS.length,
    totalSubmissions: allSubmissions.length,
    acceptedSubmissions,
    rejectedSubmissions,
    avgPointsPerParticipant: Math.round(avgPoints),
    maxScore,
  };
}

export function getRecentActivities(participants: Participant[], limit: number = 10): Activity[] {
  const activities: Activity[] = [];

  participants.forEach(participant => {
    participant.submissions.forEach(submission => {
      if (submission.verdict === 'Accepted') {
        activities.push({
          id: `${submission.id}-solved`,
          type: 'problem_solved',
          participantName: participant.name,
          description: `solved ${submission.problemCode}`,
          timestamp: submission.submittedAt,
          problemCode: submission.problemCode,
        });
      }
    });
  });

  return activities.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()).slice(0, limit);
}

export function getProblems(): Problem[] {
  return PROBLEMS;
}

export function getInitialData() {
  const participants = generateMockParticipants(120);
  const submissions = getAllSubmissions(participants);
  const problems = getProblems();
  return { participants, submissions, problems };
}
