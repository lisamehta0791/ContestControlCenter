'use client';

import { PageLayout } from '@/components/page-layout';
import { SubmissionsContent } from '@/components/submissions/submissions-content';

export default function SubmissionsPage() {
  return (
    <PageLayout contestName="Submissions Monitoring" showCountdown>
      <SubmissionsContent />
    </PageLayout>
  );
}
