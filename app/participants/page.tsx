'use client';

import { PageLayout } from '@/components/page-layout';
import { ParticipantsContent } from '@/components/participants/participants-content';

export default function ParticipantsPage() {
  return (
    <PageLayout contestName="Participants Management" showCountdown>
      <ParticipantsContent />
    </PageLayout>
  );
}
