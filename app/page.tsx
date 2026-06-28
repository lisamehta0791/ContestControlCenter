'use client';

import { PageLayout } from '@/components/page-layout';
import { DashboardContent } from '@/components/dashboard/dashboard-content';

export default function DashboardPage() {
  return (
    <PageLayout contestName="CodeChef Round 123" showCountdown>
      <DashboardContent />
    </PageLayout>
  );
}
