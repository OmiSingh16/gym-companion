'use client';

import { Star, Video, LayoutGrid } from 'lucide-react';
import { MUSCLE_GROUPS } from '@/lib/constants';

export default function MuscleGroupNav({
  activeGroup,
  onGroupChange,
  activeSmart,
  onSmartChange,
  counts,
}) {
  const total = Object.values(counts).reduce((a, b) => a + b, 0);

  const Item = ({ active, onClick, children, count, dotColor }) => (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'true' : undefined}
      className={`w-full flex items-center gap-3 h-10 rounded-md px-3 text-body font-medium transition-colors duration-[120ms] text-left ${
        active
          ? 'bg-bg-active text-text-primary'
          : 'text-text-secondary hover:bg-bg-hover hover:text-text-primary'
      }`}
    >
      {dotColor && (
        <span
          className="w-2 h-2 rounded-full shrink-0"
          style={{ backgroundColor: dotColor }}
          aria-hidden="true"
        />
      )}
      <span className="flex-1 truncate">{children}</span>
      {typeof count === 'number' && (
        <span className="text-caption text-text-muted tabular-nums">{count}</span>
      )}
    </button>
  );

  return (
    <nav aria-label="Muscle groups" className="space-y-1">
      <Item
        active={activeGroup === 'all' && !activeSmart}
        onClick={() => {
          onGroupChange('all');
          onSmartChange(null);
        }}
        count={total}
      >
        <span className="inline-flex items-center gap-3">
          <LayoutGrid size={16} strokeWidth={1.75} aria-hidden="true" />
          All exercises
        </span>
      </Item>

      {MUSCLE_GROUPS.map((g) => (
        <Item
          key={g.id}
          active={activeGroup === g.id && !activeSmart}
          onClick={() => {
            onGroupChange(g.id);
            onSmartChange(null);
          }}
          count={counts[g.id] || 0}
          dotColor={`var(${g.token})`}
        >
          {g.label}
        </Item>
      ))}

      <div className="pt-3 mt-3 border-t border-border-subtle space-y-1">
        <Item
          active={activeSmart === 'favorites'}
          onClick={() => onSmartChange(activeSmart === 'favorites' ? null : 'favorites')}
        >
          <span className="inline-flex items-center gap-3">
            <Star size={16} strokeWidth={1.75} aria-hidden="true" />
            Favorites
          </span>
        </Item>
        <Item
          active={activeSmart === 'has-reel'}
          onClick={() => onSmartChange(activeSmart === 'has-reel' ? null : 'has-reel')}
        >
          <span className="inline-flex items-center gap-3">
            <Video size={16} strokeWidth={1.75} aria-hidden="true" />
            Has Reel
          </span>
        </Item>
      </div>
    </nav>
  );
}