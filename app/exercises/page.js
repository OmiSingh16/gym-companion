
'use client';

import { useMemo, useState, useEffect } from 'react';
import { Plus, Dumbbell, Search as SearchIcon, X } from 'lucide-react';
import { useExercises } from '@/hooks/useExercises';
import { MUSCLE_GROUP_LABELS } from '@/lib/constants';
import Button from '@/components/ui/Button';
import SearchBar from '@/components/ui/SearchBar';
import Select from '@/components/ui/Select';
import Segmented from '@/components/ui/Segmented';
import EmptyState from '@/components/ui/EmptyState';
import Skeleton from '@/components/ui/Skeleton';
import MuscleGroupNav from '@/components/exercises/MuscleGroupNav';
import MuscleGroupChips from '@/components/exercises/MuscleGroupChips';
import ExerciseGrid from '@/components/exercises/ExerciseGrid';
import ExerciseForm from '@/components/exercises/ExerciseForm';
import ExerciseDetails from '@/components/exercises/ExerciseDetails';
import { useToast } from '@/providers/ToastProvider';

const SORT_OPTIONS = [
  { value: 'recent', label: 'Recently added' },
  { value: 'name', label: 'Name (A-Z)' },
  { value: 'favorite', label: 'Favorites first' },
];

export default function ExercisesPage() {
  const { exercises, referenceCounts, loading, error, create, update, remove, toggleFav } = useExercises();
  const { toast } = useToast();

  const [activeGroup, setActiveGroup] = useState('all');
  const [activeSmart, setActiveSmart] = useState(null);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('recent');
  const [view, setView] = useState('grid');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [viewing, setViewing] = useState(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('gym-companion:exercises-view');
      if (stored === 'list' || stored === 'grid') setView(stored);
    } catch {}
  }, []);

  const setViewPersist = (v) => {
    setView(v);
    try { localStorage.setItem('gym-companion:exercises-view', v); } catch {}
  };

  const counts = useMemo(() => {
    const c = {};
    for (const ex of exercises) c[ex.muscle_group] = (c[ex.muscle_group] || 0) + 1;
    return c;
  }, [exercises]);

  const filtered = useMemo(() => {
    let list = exercises;
    if (activeSmart === 'favorites') list = list.filter((e) => e.is_favorite);
    if (activeSmart === 'has-reel') {
      list = list.filter((e) => (referenceCounts[e.id] || 0) > 0);
    }
    if (!activeSmart && activeGroup !== 'all') {
      list = list.filter((e) => e.muscle_group === activeGroup);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter((e) =>
        e.name.toLowerCase().includes(q) ||
        (e.equipment || '').toLowerCase().includes(q) ||
        (e.steps || []).some((s) => s.toLowerCase().includes(q))
      );
    }
    const sorted = [...list];
    if (sort === 'name') sorted.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'favorite') sorted.sort((a, b) => Number(b.is_favorite) - Number(a.is_favorite));
    return sorted;
  }, [exercises, activeGroup, activeSmart, search, sort, referenceCounts]);

  const handleSave = async (payload) => {
    try {
      if (editing) {
        await update(editing.id, payload);
        toast({ title: 'Exercise updated', variant: 'success' });
      } else {
        await create(payload);
        toast({ title: 'Exercise added', variant: 'success' });
      }
      setEditing(null);
    } catch (e) {
      toast({ title: 'Could not save exercise', description: e.message, variant: 'error' });
      throw e;
    }
  };

  const handleToggleFavorite = async (id, next) => {
    try {
      await toggleFav(id, next);
      toast({ title: next ? 'Added to favorites' : 'Removed from favorites', variant: 'success' });
    } catch (e) {
      toast({ title: 'Could not update favorite', description: e.message, variant: 'error' });
    }
  };

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openDetails = (ex) => {
    setViewing(ex);
    setDetailsOpen(true);
  };

  const handleOpenEditFromDetails = (ex) => {
    setDetailsOpen(false);
    setEditing(ex);
    setFormOpen(true);
  };

  const handleDeleteFromDetails = async (id) => {
    await remove(id);
    setDetailsOpen(false);
    setViewing(null);
  };

  const handleAddToWorkout = () => {
    toast({
      title: 'Workout planner arrives in Phase 3',
      description: 'This exercise will be selectable there.',
      variant: 'info',
    });
  };

  if (loading) {
    return (
      <div>
        <header className="mb-6">
          <h1 className="text-h1 text-text-primary">Exercises</h1>
        </header>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-bg-card border border-border rounded-lg p-4">
              <Skeleton className="h-5 w-20 mb-3" />
              <Skeleton className="h-6 w-3/4 mb-2" />
              <Skeleton className="h-4 w-1/2 mb-4" />
              <Skeleton className="h-4 w-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <header className="mb-6">
          <h1 className="text-h1 text-text-primary">Exercises</h1>
        </header>
        <div className="bg-error-subtle border border-error-border rounded-lg p-5">
          <p className="text-body text-error">Could not load exercises: {error}</p>
        </div>
      </div>
    );
  }

  if (exercises.length === 0) {
    return (
      <div>
        <header className="mb-6">
          <h1 className="text-h1 text-text-primary">Exercises</h1>
        </header>
        <div className="bg-bg-card border border-border rounded-lg">
          <EmptyState
            icon={Dumbbell}
            title="Build your exercise library"
            description="Add the exercises you do, with technique notes and Reels so you never forget the form."
            primaryAction={<Button icon={Plus} onClick={openCreate}>Add exercise</Button>}
          />
        </div>
        <ExerciseForm
          open={formOpen}
          onClose={() => setFormOpen(false)}
          onSave={handleSave}
          exercise={editing}
          mode={editing ? 'edit' : 'create'}
        />
      </div>
    );
  }

  const activeGroupLabel = activeGroup !== 'all' ? MUSCLE_GROUP_LABELS[activeGroup] : null;
  const noResults = filtered.length === 0;

  return (
    <div>
      <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-6">
        <div>
          <h1 className="text-h1 text-text-primary">Exercises</h1>
          <p className="text-body text-text-secondary mt-1">
            {exercises.length} {exercises.length === 1 ? 'exercise' : 'exercises'} in your library
          </p>
        </div>
        <Button icon={Plus} onClick={openCreate}>Add exercise</Button>
      </header>

      <div className="md:hidden mb-4">
        <MuscleGroupChips
          activeGroup={activeGroup}
          onGroupChange={setActiveGroup}
          activeSmart={activeSmart}
          onSmartChange={setActiveSmart}
        />
      </div>

      <div className="flex gap-6">
        <aside className="hidden md:block w-60 shrink-0">
          <div className="sticky top-[88px]">
            <MuscleGroupNav
              activeGroup={activeGroup}
              onGroupChange={setActiveGroup}
              activeSmart={activeSmart}
              onSmartChange={setActiveSmart}
              counts={counts}
            />
          </div>
        </aside>

        <div className="flex-1 min-w-0">
          <div className="flex flex-col md:flex-row gap-3 mb-4">
            <div className="flex-1 max-w-md">
              <SearchBar value={search} onChange={setSearch} placeholder="Search exercises..." />
            </div>
            <div className="flex gap-2">
              <Select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                options={SORT_OPTIONS}
                surface="page"
                className="w-44"
              />
              <Segmented
                value={view}
                onChange={setViewPersist}
                options={[
                  { value: 'grid', label: 'Grid' },
                  { value: 'list', label: 'List' },
                ]}
              />
            </div>
          </div>

          {(activeGroup !== 'all' || activeSmart || search) && (
            <div className="flex flex-wrap items-center gap-2 mb-4">
              {activeGroup !== 'all' && (
                <span className="inline-flex items-center gap-1 h-7 px-3 rounded-full bg-accent-subtle text-accent border border-accent-border text-caption font-medium">
                  {activeGroupLabel}
                  <button
                    type="button"
                    onClick={() => setActiveGroup('all')}
                    aria-label="Clear muscle group filter"
                    className="ml-1 -mr-1 w-4 h-4 inline-flex items-center justify-center hover:bg-accent-border rounded-full"
                  >
                    <X size={10} strokeWidth={2} />
                  </button>
                </span>
              )}
              {activeSmart && (
                <span className="inline-flex items-center gap-1 h-7 px-3 rounded-full bg-accent-subtle text-accent border border-accent-border text-caption font-medium">
                  {activeSmart === 'favorites' ? 'Favorites' : 'Has Reel'}
                  <button
                    type="button"
                    onClick={() => setActiveSmart(null)}
                    aria-label="Clear smart filter"
                    className="ml-1 -mr-1 w-4 h-4 inline-flex items-center justify-center hover:bg-accent-border rounded-full"
                  >
                    <X size={10} strokeWidth={2} />
                  </button>
                </span>
              )}
              {search && (
                <span className="inline-flex items-center gap-1 h-7 px-3 rounded-full bg-bg-elevated text-text-secondary border border-border text-caption font-medium">
                  Search: "{search}"
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    aria-label="Clear search"
                    className="ml-1 -mr-1 w-4 h-4 inline-flex items-center justify-center hover:bg-bg-hover rounded-full"
                  >
                    <X size={10} strokeWidth={2} />
                  </button>
                </span>
              )}
              <button
                type="button"
                onClick={() => { setActiveGroup('all'); setActiveSmart(null); setSearch(''); }}
                className="text-caption text-info hover:underline ml-1"
              >
                Clear all
              </button>
            </div>
          )}

          {noResults ? (
            <div className="bg-bg-card border border-border rounded-lg">
              {search ? (
                <EmptyState
                  icon={SearchIcon}
                  title={'No exercises match "' + search + '"'}
                  description="Try a different search or clear filters."
                  primaryAction={
                    <Button variant="secondary" onClick={() => { setSearch(''); setActiveGroup('all'); setActiveSmart(null); }}>
                      Clear filters
                    </Button>
                  }
                />
              ) : activeGroup !== 'all' ? (
                <EmptyState
                  icon={Dumbbell}
                  title={'No ' + activeGroupLabel + ' exercises yet'}
                  description={'Add your first ' + activeGroupLabel + ' exercise to get started.'}
                  primaryAction={<Button icon={Plus} onClick={openCreate}>Add {activeGroupLabel} exercise</Button>}
                />
              ) : (
                <EmptyState
                  icon={SearchIcon}
                  title="No exercises found"
                  description="Try clearing filters."
                  primaryAction={
                    <Button variant="secondary" onClick={() => { setSearch(''); setActiveGroup('all'); setActiveSmart(null); }}>
                      Clear filters
                    </Button>
                  }
                />
              )}
            </div>
          ) : (
            <ExerciseGrid
              exercises={filtered}
              view={view}
              onOpen={openDetails}
              onToggleFavorite={handleToggleFavorite}
              referenceCounts={referenceCounts}
            />
          )}
        </div>
      </div>

      <ExerciseForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSave={handleSave}
        exercise={editing}
        mode={editing ? 'edit' : 'create'}
      />

      {viewing && (
        <ExerciseDetails
          open={detailsOpen}
          onClose={() => { setDetailsOpen(false); setViewing(null); }}
          exercise={viewing}
          onEdit={handleOpenEditFromDetails}
          onDelete={handleDeleteFromDetails}
          onToggleFavorite={handleToggleFavorite}
          onAddToWorkout={handleAddToWorkout}
        />
      )}
    </div>
  );
}
