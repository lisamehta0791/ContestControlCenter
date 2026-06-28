export const INSTITUTIONS = [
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

export const COUNTRIES = [
  'India',
  'USA',
  'UK',
  'Canada',
  'Australia',
  'Germany',
  'France',
  'Japan',
  'China',
  'Singapore',
];

export const LANGUAGES = ['C++17', 'Java', 'Python 3', 'JavaScript', 'C', 'Go', 'Rust'] as const;

// Contest is modeled as already in progress: started 90 minutes ago, ends in 90 minutes (3h total).
// Computed once at module load so the demo always shows a "Live" contest with a real countdown.
export const CONTEST_START_TIME = new Date(Date.now() - 90 * 60 * 1000);
export const CONTEST_END_TIME = new Date(Date.now() + 90 * 60 * 1000);

// ICPC-style penalty: each wrong attempt on a problem before it is solved adds this many minutes.
export const PENALTY_PER_WRONG_ATTEMPT_MINUTES = 20;
