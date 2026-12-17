'use client';

import { Star, Video } from 'lucide-react';
import { MUSCLE_GROUPS } from '@/lib/constants';

export default function MuscleGroupChips({
  activeGroup,
  onGroupChange,
  activeSmart,
  onSmartChange,
}) {
  const Chip = ({ active, onClick, children, dotColor }) => (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-full text-body-sm font-medium whitespace-nowrap border transition-colors duration-[120ms] ${
        active
          ? 'bg-bg-active text-text-primary border-accent-border'
          : 'bg-bg-secondary text-text-secondary border-border hover:bg-bg-hover hover:text-text-primary'
      }`}
    >
      {dotColor && (
        <span
          className="w-2 h-2 rounded-full shrink-0"
          style={{ backgroundColor: dotColor }}
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  );

  return (
    <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 [&::-webkit-scrollbar]:hidden">
      <Chip
        active={activeGroup === 'all' && !activeSmart}
        onClick={() => {
          onGroupChange('all');
          onSmartChange(null);
        }}
      >
        All
      </Chip>
      {MUSCLE_GROUPS.map((g) => (
        <Chip
          key={g.id}
          active={activeGroup === g.id && !activeSmart}
          onClick={() => {
            onGroupChange(g.id);
            onSmartChange(null);
          }}
          dotColor={`var(${g.token})`}
        >
          {g.label}
        </Chip>
      ))}
      <Chip
        active={activeSmart === 'favorites'}
        onClick={() => onSmartChange(activeSmart === 'favorites' ? null : 'favorites')}
      >
        <Star size={14} strokeWidth={1.75} aria-hidden="true" />
        Favorites
      </Chip>
      <Chip
        active={activeSmart === 'has-reel'}
        onClick={() => onSmartChange(activeSmart === 'has-reel' ? null : 'has-reel')}
      >
        <Video size={14} strokeWidth={1.75} aria-hidden="true" />
        Has Reel
      </Chip>
    </div>
  );
}