'use client';

import React, { createContext, useEffect, useState, useCallback } from 'react';
import { Participant, Submission, Problem, Activity, ContestMode, RejudgeHistory, Verdict } from './types';
import { getInitialData, getContestStats, getRecentActivities } from './mock-data';
import { recalculateLeaderboard } from './utils-contest';
import { INSTITUTIONS, COUNTRIES, LANGUAGES } from './constants';

function getRandomElement<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

const NEW_PARTICIPANT_FIRST_NAMES = [
  'Aarav', 'Ananya', 'Arjun', 'Bhavna', 'Chetan', 'Disha', 'Ekansh', 'Fiona', 'Gaurav', 'Harsh',
];
const NEW_PARTICIPANT_LAST_NAMES = ['Singh', 'Kumar', 'Sharma', 'Patel', 'Verma', 'Reddy', 'Gupta'];

interface ContestContextType {
  participants: Participant[];
  submissions: Submission[];
  problems: Problem[];
  activities: Activity[];
  contestMode: ContestMode;
  stats: any;
  rejudgeHistory: RejudgeHistory[];
  isMounted: boolean;
  setContestMode: (mode: ContestMode) => void;
  rejudgeSubmission: (submissionId: string, newVerdict: Verdict, newPoints: number) => void;
  undoLastRejudge: () => void;
  addActivity: (activity: Activity) => void;
}

export const ContestContext = createContext<ContestContextType | undefined>(undefined);

export function ContestProvider({ children }: { children: React.ReactNode }) {
  const [isMounted, setIsMounted] = useState(false);
  const [problems, setProblems] = useState<Problem[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [contestMode, setContestModeState] = useState<ContestMode>({ isFrozen: false });
  const [rejudgeHistory, setRejudgeHistory] = useState<RejudgeHistory[]>([]);

  // Add activity (hoisted before callbacks/effects that use it)
  const addActivity = useCallback((activity: Activity) => {
    setActivities(prev => [activity, ...prev].slice(0, 100));
  }, []);

  // Initialize on mount
  useEffect(() => {
    const { participants: initParticipants, submissions: initSubmissions, problems: initProblems } = getInitialData();
    setProblems(initProblems);
    setSubmissions(initSubmissions);
    setParticipants(recalculateLeaderboard(initParticipants, initSubmissions, initProblems));
    setActivities(getRecentActivities(initParticipants, 15));
    setIsMounted(true);
  }, []);

  // Simulate live submissions every 2-5 seconds (continues even when frozen - only display freezes)
  useEffect(() => {
    if (!isMounted || participants.length === 0 || problems.length === 0) return;

    const interval = setInterval(() => {
      const randomParticipant = participants[Math.floor(Math.random() * participants.length)];
      const randomProblem = problems[Math.floor(Math.random() * problems.length)];
      const verdicts: Verdict[] = ['Accepted', 'Wrong Answer', 'Runtime Error', 'Time Limit Exceeded'];
      const verdict = verdicts[Math.floor(Math.random() * verdicts.length)];

      let points = 0;
      if (verdict === 'Accepted') points = randomProblem.pointsFullScore;
      else if (verdict === 'Wrong Answer') points = randomProblem.pointsPartialScore;

      const newSubmission: Submission = {
        id: `sub-${Date.now()}-${Math.random()}`,
        participantId: randomParticipant.id,
        participantName: randomParticipant.name,
        problemId: randomProblem.id,
        problemCode: randomProblem.code,
        verdict,
        points,
        language: getRandomElement(LANGUAGES),
        submittedAt: new Date(),
        isFrozen: false,
      };

      setSubmissions(prev => [...prev, newSubmission]);
      addActivity({
        id: `activity-submission-${newSubmission.id}`,
        type: 'submission',
        participantName: randomParticipant.name,
        description: `submitted ${randomProblem.code} (${verdict})`,
        timestamp: newSubmission.submittedAt,
        problemCode: randomProblem.code,
      });
    }, 2000 + Math.random() * 3000);

    return () => clearInterval(interval);
  }, [isMounted, participants, problems, addActivity]);

  // Occasionally simulate a new participant joining the contest
  useEffect(() => {
    if (!isMounted) return;

    const interval = setInterval(() => {
      if (Math.random() > 0.35) return;

      const name = `${getRandomElement(NEW_PARTICIPANT_FIRST_NAMES)} ${getRandomElement(NEW_PARTICIPANT_LAST_NAMES)}`;
      const newParticipant: Participant = {
        id: `p-new-${Date.now()}`,
        name,
        institution: getRandomElement(INSTITUTIONS),
        country: getRandomElement(COUNTRIES),
        problemsSolved: 0,
        totalPoints: 0,
        penaltyTime: 0,
        status: 'Active',
        lastSubmissionTime: new Date(0),
        rank: 0,
        submissions: [],
      };

      setParticipants(prev => [...prev, newParticipant]);
      addActivity({
        id: `activity-join-${newParticipant.id}`,
        type: 'participant_joined',
        participantName: name,
        description: 'joined the contest',
        timestamp: new Date(),
      });
    }, 12000 + Math.random() * 8000);

    return () => clearInterval(interval);
  }, [isMounted, addActivity]);

  // Recalculate leaderboard when submissions change.
  // We use setParticipants with a callback to read the latest participants
  // without adding them to the dependency array (which would cause an infinite loop).
  useEffect(() => {
    if (!isMounted) return;
    setParticipants(prev => recalculateLeaderboard(prev, submissions, problems));
  }, [submissions, isMounted]); // problems is stable after mount

  // Handle freeze mode
  const setContestMode = useCallback((mode: ContestMode) => {
    if (mode.isFrozen && !contestMode.isFrozen) {
      // Capture snapshot when freezing
      mode.frozenLeaderboardSnapshot = participants;
      addActivity({
        id: `activity-${Date.now()}`,
        type: 'freeze',
        participantName: 'Contest Admin',
        description: 'Leaderboard frozen',
        timestamp: new Date(),
      });
    } else if (!mode.isFrozen && contestMode.isFrozen) {
      addActivity({
        id: `activity-${Date.now()}`,
        type: 'unfreeze',
        participantName: 'Contest Admin',
        description: 'Leaderboard unfrozen',
        timestamp: new Date(),
      });
    }
    setContestModeState(mode);
  }, [contestMode.isFrozen, participants, addActivity]);

  // Rejudge a submission (avoid nesting setState calls)
  const rejudgeSubmission = useCallback((submissionId: string, newVerdict: Verdict, newPoints: number) => {
    let originalVerdict: Verdict | undefined;
    let originalPoints: number | undefined;
    let participantName: string | undefined;
    let problemCode: string | undefined;

    // Update submissions
    setSubmissions(prev => 
      prev.map(sub => {
        if (sub.id === submissionId) {
          originalVerdict = sub.verdict;
          originalPoints = sub.points;
          participantName = sub.participantName;
          problemCode = sub.problemCode;

          return {
            ...sub,
            verdict: newVerdict,
            points: newPoints,
            originalVerdict: sub.verdict,
            originalPoints: sub.points,
            rejudgedAt: new Date(),
          };
        }
        return sub;
      })
    );

    // Record history after submission update
    if (originalVerdict && originalPoints !== undefined) {
      setRejudgeHistory(history => [...history, {
        submissionId,
        originalVerdict: originalVerdict!,
        originalPoints: originalPoints!,
        newVerdict,
        newPoints,
        timestamp: new Date(),
      }]);

      // Add activity
      addActivity({
        id: `activity-${Date.now()}`,
        type: 'rejudge',
        participantName: participantName || 'Unknown',
        description: `${problemCode || 'Unknown'}: ${originalVerdict} → ${newVerdict}`,
        timestamp: new Date(),
        problemCode,
      });
    }
  }, [addActivity]);

  // Undo last rejudge
  const undoLastRejudge = useCallback(() => {
    setRejudgeHistory(prev => {
      if (prev.length === 0) return prev;
      const lastRejudge = prev[prev.length - 1];
      
      // Revert the submission
      setSubmissions(subs =>
        subs.map(sub => {
          if (sub.id === lastRejudge.submissionId) {
            return {
              ...sub,
              verdict: lastRejudge.originalVerdict,
              points: lastRejudge.originalPoints,
              originalVerdict: undefined,
              originalPoints: undefined,
              rejudgedAt: undefined,
            };
          }
          return sub;
        })
      );

      return prev.slice(0, -1);
    });
  }, []);

  const stats = isMounted ? getContestStats(participants) : { totalParticipants: 0, totalProblems: 0, totalSubmissions: 0, acceptedSubmissions: 0, rejectedSubmissions: 0, avgPointsPerParticipant: 0, maxScore: 0 };

  const value: ContestContextType = {
    participants,
    submissions,
    problems,
    activities,
    contestMode,
    stats,
    rejudgeHistory,
    isMounted,
    setContestMode,
    rejudgeSubmission,
    undoLastRejudge,
    addActivity,
  };

  return (
    <ContestContext.Provider value={value}>
      {children}
    </ContestContext.Provider>
  );
}