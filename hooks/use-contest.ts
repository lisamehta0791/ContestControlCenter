import { useContext } from 'react';
import { ContestContext } from '@/lib/contest-context';

export function useContest() {
  const context = useContext(ContestContext);
  if (!context) {
    throw new Error('useContest must be used within ContestProvider');
  }
  return context;
}
