import { Participant, Submission } from './types';

export function exportLeaderboardCSV(participants: Participant[]) {
  const headers = ['Rank', 'Name', 'Institution', 'Country', 'Problems Solved', 'Penalty Time (min)', 'Total Points', 'Status', 'Last Submission'];
  const rows = participants.map(p => [
    p.rank,
    p.name,
    p.institution,
    p.country,
    p.problemsSolved,
    p.penaltyTime,
    p.totalPoints,
    p.status,
    p.lastSubmissionTime.toLocaleString(),
  ]);

  const csv = [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
  downloadCSV(csv, 'leaderboard.csv');
}

export function exportParticipantsCSV(participants: Participant[]) {
  const headers = ['Rank', 'Name', 'Institution', 'Country', 'Problems Solved', 'Penalty Time (min)', 'Total Points', 'Status'];
  const rows = participants.map(p => [
    p.rank,
    p.name,
    p.institution,
    p.country,
    p.problemsSolved,
    p.penaltyTime,
    p.totalPoints,
    p.status,
  ]);

  const csv = [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
  downloadCSV(csv, 'participants.csv');
}

export function exportSubmissionsCSV(submissions: Submission[]) {
  const headers = ['Participant', 'Problem', 'Verdict', 'Language', 'Points', 'Time', 'Memory'];
  const rows = submissions.map(s => [
    s.participantName,
    s.problemCode,
    s.verdict,
    s.language,
    s.points,
    s.executionTime ? `${s.executionTime}ms` : '-',
    s.memory ? `${s.memory}KB` : '-',
  ]);

  const csv = [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
  downloadCSV(csv, 'submissions.csv');
}

function downloadCSV(csv: string, filename: string) {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
