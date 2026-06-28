'use client';

import React from 'react';
import { Sidebar } from './sidebar';
import { Header } from './header';

interface PageLayoutProps {
  children: React.ReactNode;
  contestName?: string;
  showCountdown?: boolean;
}

export function PageLayout({
  children,
  contestName,
  showCountdown,
}: PageLayoutProps) {
  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col ml-64">
        <Header contestName={contestName} showCountdown={showCountdown} />
        <main className="flex-1 overflow-auto bg-background">{children}</main>
      </div>
    </div>
  );
}
