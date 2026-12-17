'use client';

import Sidebar from './Sidebar';
import TopBar from './TopBar';
import BottomNav from './BottomNav';

export default function AppShell({ children }) {
  return (
    <div className="min-h-dvh bg-bg-primary">
      <Sidebar />
      <div className="md:pl-sidebar-collapsed xl:pl-sidebar transition-[padding] duration-base">
        <TopBar />
        <main
          id="main"
          className="mx-auto w-full max-w-content"
          style={{ paddingLeft: 'var(--page-padding-x)', paddingRight: 'var(--page-padding-x)' }}
        >
          <div className="pt-6 md:pt-8 pb-24 md:pb-12">{children}</div>
        </main>
      </div>
      <BottomNav />
    </div>
  );
}