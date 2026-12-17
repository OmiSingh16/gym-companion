'use client';

import Link from 'next/link';
import { Search, Plus, Dumbbell } from 'lucide-react';

export default function TopBar() {
  return (
    <header className="sticky top-0 z-sticky h-topbar bg-bg-secondary/90 backdrop-blur-md border-b border-border">
      <div className="h-full px-4 md:px-6 flex items-center gap-3">
        {/* Mobile logo mark */}
        <Link href="/" className="md:hidden flex items-center gap-2" aria-label="Gym Companion home">
          <div className="w-6 h-6 rounded-sm bg-accent flex items-center justify-center">
            <Dumbbell size={14} strokeWidth={2} className="text-text-on-accent" />
          </div>
          <span className="text-body font-semibold text-text-primary">Gym Companion</span>
        </Link>

        {/* Desktop spacer */}
        <div className="hidden md:block flex-1" />

        {/* Search trigger (desktop only for now) */}
        <button
          type="button"
          aria-label="Search"
          className="hidden md:flex items-center gap-2 h-10 w-80 px-3 rounded-md bg-bg-card border border-border-input text-body-sm text-text-muted hover:border-border-strong transition-colors duration-[120ms]"
        >
          <Search size={16} strokeWidth={1.75} />
          <span className="flex-1 text-left">Search exercises, meals…</span>
          <kbd className="text-caption text-text-muted bg-bg-elevated rounded-xs px-1.5 py-0.5 font-mono">
            ⌘K
          </kbd>
        </button>

        {/* Mobile search icon */}
        <button
          type="button"
          aria-label="Search"
          className="md:hidden ml-auto w-10 h-10 rounded-md flex items-center justify-center text-text-secondary hover:bg-bg-hover"
        >
          <Search size={20} strokeWidth={1.75} />
        </button>

        {/* Quick add (desktop) */}
        <button
          type="button"
          aria-label="Quick add"
          className="hidden md:flex w-10 h-10 rounded-md items-center justify-center text-text-secondary hover:bg-bg-hover hover:text-text-primary transition-colors duration-[120ms]"
        >
          <Plus size={20} strokeWidth={1.75} />
        </button>

        {/* Avatar */}
        <button
          type="button"
          aria-label="Account"
          className="w-8 h-8 rounded-full bg-bg-elevated border border-border text-body-sm font-semibold text-text-primary flex items-center justify-center hover:border-border-strong transition-colors duration-[120ms]"
        >
          GC
        </button>
      </div>
    </header>
  );
}