'use client';

import { useMemo, useState } from 'react';
import { Search, Check } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import { MUSCLE_GROUPS, MUSCLE_GROUP_LABELS } from '@/lib/constants';
import { cn } from '@/lib/utils';

export default function ExercisePicker({
  open,
  onClose,
  exercises,
  alreadyAdded = [],
  onConfirm,
}) {
  const [selected, setSelected] = useState([]);
  const [search, setSearch] = useState('');

  const alreadySet = useMemo(
    () => new Set(alreadyAdded.map((a) => a.exercise_id)),
    [alreadyAdded]
  );

  const grouped = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = exercises.filter((e) => {
      if (!q) return true;
      return (
        e.name.toLowerCase().includes(q) ||
        (e.equipment || '').toLowerCase().includes(q) ||
        (e.muscle_group || '').toLowerCase().includes(q)
      );
    });
    const map = {};
    for (const ex of list) {
      if (!map[ex.muscle_group]) map[ex.muscle_group] = [];
      map[ex.muscle_group].push(ex);
    }
    return map;
  }, [exercises, search]);

  const toggle = (id) => {
    if (alreadySet.has(id)) return;
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleConfirm = () => {
    const picked = exercises.filter((e) => selected.includes(e.id));
    onConfirm(picked);
    setSelected([]);
    setSearch('');
    onClose();
  };

  const handleClose = () => {
    setSelected([]);
    setSearch('');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Add exercises"
      size="md"
      footer={
        <>
          <Button variant="ghost" onClick={handleClose}>
            Cancel
          </Button>
          <Button onClick={handleConfirm} disabled={selected.length === 0}>
            Add {selected.length > 0 ? '(' + selected.length + ')' : ''}
          </Button>
        </>
      }
    >
      <div className="relative mb-4">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none">
          <Search size={16} strokeWidth={1.75} aria-hidden="true" />
        </span>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search exercises..."
          className="w-full h-10 rounded-md border border-border-input bg-bg-card pl-9 pr-3 text-body text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent focus:shadow-focus-input transition-colors duration-[120ms]"
          autoFocus
        />
      </div>

      {Object.keys(grouped).length === 0 ? (
        <p className="text-body text-text-muted text-center py-6">
          No exercises match &quot;{search}&quot;
        </p>
      ) : (
        <div className="space-y-4">
          {MUSCLE_GROUPS.map((group) => {
            const items = grouped[group.id] || [];
            if (items.length === 0) return null;
            return (
              <div key={group.id}>
                <div className="flex items-center gap-2 mb-2">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: 'var(' + group.token + ')' }}
                  />
                  <p className="text-caption text-text-muted font-medium">
                    {group.label} ({items.length})
                  </p>
                </div>
                <div className="space-y-0.5">
                  {items.map((ex) => {
                    const already = alreadySet.has(ex.id);
                    const isSelected = selected.includes(ex.id);
                    return (
                      <button
                        key={ex.id}
                        type="button"
                        onClick={() => toggle(ex.id)}
                        disabled={already}
                        className={cn(
                          'w-full flex items-center gap-3 px-3 py-2 rounded-md text-left transition-colors duration-[120ms]',
                          already
                            ? 'opacity-50 cursor-not-allowed'
                            : isSelected
                            ? 'bg-accent-subtle text-text-primary'
                            : 'hover:bg-bg-hover text-text-secondary hover:text-text-primary'
                        )}
                      >
                        <span
                          className={cn(
                            'w-[18px] h-[18px] rounded-xs border flex items-center justify-center shrink-0',
                            isSelected
                              ? 'bg-accent border-accent'
                              : 'border-border-input bg-bg-secondary'
                          )}
                        >
                          {(isSelected || already) && (
                            <Check size={12} strokeWidth={3} className="text-text-on-accent" />
                          )}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="text-body font-medium truncate">{ex.name}</p>
                          <p className="text-caption text-text-muted truncate">
                            {[ex.equipment, ex.difficulty].filter(Boolean).join(' ? ')}
                          </p>
                        </div>
                        {already && (
                          <span className="text-caption text-text-muted">Added</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Modal>
  );
}
