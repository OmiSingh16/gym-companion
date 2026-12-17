'use client';

import { useEffect, useState } from 'react';
import { Pencil, Trash2, AlertTriangle, MoreHorizontal } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import IconButton from '@/components/ui/IconButton';
import Badge from '@/components/ui/Badge';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import Skeleton from '@/components/ui/Skeleton';
import { MUSCLE_GROUPS } from '@/lib/constants';
import { useDevice } from '@/providers/DeviceProvider';
import * as refDb from '@/lib/db/references';
import { useToast } from '@/providers/ToastProvider';
import ReferencesSection from './ReferencesSection';

const DIFFICULTY_TONE = {
  Beginner: 'success',
  Intermediate: 'warning',
  Advanced: 'error',
};

export default function ExerciseDetails({
  open,
  onClose,
  exercise,
  onEdit,
  onDelete,
  onAddToWorkout,
  showAddToWorkout = true,
}) {
  const { deviceId } = useDevice();
  const { toast } = useToast();
  const [references, setReferences] = useState([]);
  const [refsLoading, setRefsLoading] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!open || !exercise) return;
    let cancelled = false;
    setRefsLoading(true);
    refDb
      .listReferencesForExercise(exercise.id)
      .then((rows) => {
        if (!cancelled) setReferences(rows);
      })
      .catch((e) => {
        console.error('Failed to load references:', e);
      })
      .finally(() => {
        if (!cancelled) setRefsLoading(false);
      });
    return () => { cancelled = true; };
  }, [open, exercise]);

  if (!exercise) return null;

  const group = MUSCLE_GROUPS.find((g) => g.id === exercise.muscle_group);
  const steps = exercise.steps || [];
  const cues = exercise.cues || [];
  const mistakes = exercise.mistakes || [];
  const canAddToWorkout = !!onAddToWorkout && showAddToWorkout;

  const handleAddRef = async (payload) => {
    const row = await refDb.createReference(deviceId, { ...payload, exercise_id: exercise.id });
    setReferences((prev) => [...prev, row]);
    return row;
  };

  const handleUpdateRef = async (id, patch) => {
    const row = await refDb.updateReference(id, patch);
    setReferences((prev) => prev.map((r) => (r.id === id ? row : r)));
    return row;
  };

  const handleDeleteRef = async (id) => {
    const prev = references;
    setReferences((rs) => rs.filter((r) => r.id !== id));
    try {
      await refDb.deleteReference(id);
    } catch (e) {
      setReferences(prev);
      throw e;
    }
  };

  const handleConfirmDeleteExercise = async () => {
    try {
      await onDelete(exercise.id);
      toast({ title: 'Exercise deleted', variant: 'success' });
      onClose && onClose();
    } catch (e) {
      toast({ title: 'Could not delete', description: e.message, variant: 'error' });
    }
  };

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        size="lg"
        title={
          <div className="flex-1 min-w-0">
            <p className="text-h2 text-text-primary truncate">{exercise.name}</p>
            <div className="flex flex-wrap items-center gap-1.5 mt-2">
              {group && <Badge dotColor={'var(' + group.token + ')'}>{group.label}</Badge>}
              {exercise.difficulty && (
                <Badge variant={DIFFICULTY_TONE[exercise.difficulty] || 'neutral'}>
                  {exercise.difficulty}
                </Badge>
              )}
              {exercise.equipment && <Badge>{exercise.equipment}</Badge>}
            </div>
          </div>
        }
        footer={
          <>
            {/* DESKTOP */}
            <div className="hidden md:flex md:items-center md:gap-2 md:w-full md:justify-end">
              {onDelete && (
                <Button variant="ghost" onClick={() => setConfirmDelete(true)}>
                  <Trash2 size={16} strokeWidth={1.75} aria-hidden="true" />
                  Delete
                </Button>
              )}
              {onEdit && (
                <Button variant="secondary" onClick={() => { onClose && onClose(); onEdit(exercise); }}>
                  <Pencil size={16} strokeWidth={1.75} aria-hidden="true" />
                  Edit
                </Button>
              )}
              {canAddToWorkout ? (
                <Button onClick={() => onAddToWorkout(exercise)}>
                  Add to workout
                </Button>
              ) : (
                <Button variant="secondary" onClick={onClose}>
                  Close
                </Button>
              )}
            </div>

            {/* MOBILE */}
            <div className="flex md:hidden w-full items-center gap-2">
              <div className="relative">
                <IconButton
                  icon={MoreHorizontal}
                  label="More actions"
                  variant="secondary"
                  onClick={() => setMenuOpen(!menuOpen)}
                />
                {menuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-dropdown"
                      onClick={() => setMenuOpen(false)}
                      aria-hidden="true"
                    />
                    <div className="absolute bottom-full mb-1 left-0 z-dropdown bg-bg-elevated border border-border-strong rounded-md shadow-popover min-w-[180px] py-1">
                      {onEdit && (
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            onClose && onClose();
                            onEdit(exercise);
                          }}
                          className="w-full text-left px-3 py-2 text-body text-text-primary hover:bg-bg-hover flex items-center gap-2"
                        >
                          <Pencil size={14} strokeWidth={1.75} />
                          Edit exercise
                        </button>
                      )}
                      {onDelete && (
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            setConfirmDelete(true);
                          }}
                          className="w-full text-left px-3 py-2 text-body text-error hover:bg-error-subtle flex items-center gap-2"
                        >
                          <Trash2 size={14} strokeWidth={1.75} />
                          Delete exercise
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
              {canAddToWorkout ? (
                <Button onClick={() => onAddToWorkout(exercise)} className="flex-1">
                  Add to workout
                </Button>
              ) : (
                <Button variant="secondary" onClick={onClose} className="flex-1">
                  Close
                </Button>
              )}
            </div>
          </>
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          <div className="md:col-span-3 space-y-5">
            {exercise.thumbnail_url && (
              <div className="w-full aspect-video rounded-md overflow-hidden border border-border-subtle bg-bg-secondary">
                <img src={exercise.thumbnail_url} alt={exercise.name} className="w-full h-full object-cover" />
              </div>
            )}

            {steps.length > 0 && (
              <div>
                <h4 className="text-h4 text-text-primary mb-3">How to perform</h4>
                <ol className="space-y-2.5 list-none">
                  {steps.map((step, idx) => (
                    <li key={idx} className="flex gap-3">
                      <span className="text-caption text-text-muted tabular-nums shrink-0 w-5 text-right pt-0.5">
                        {(idx + 1) + '.'}
                      </span>
                      <span className="text-body-lg text-text-secondary flex-1">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {cues.length > 0 && (
              <div>
                <h4 className="text-h4 text-text-primary mb-2">Key cues</h4>
                <div className="flex flex-wrap gap-2">
                  {cues.map((cue, i) => (
                    <Badge key={i} pill={false}>{cue}</Badge>
                  ))}
                </div>
              </div>
            )}

            {mistakes.length > 0 && (
              <div>
                <h4 className="text-h4 text-text-primary mb-2">Common mistakes</h4>
                <ul className="space-y-1.5">
                  {mistakes.map((m, i) => (
                    <li key={i} className="flex gap-2 items-start">
                      <AlertTriangle size={16} strokeWidth={1.75} className="text-warning shrink-0 mt-0.5" aria-hidden="true" />
                      <span className="text-body text-text-secondary">{m}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {steps.length === 0 && cues.length === 0 && mistakes.length === 0 && (
              <div className="text-center py-8">
                <p className="text-body text-text-muted">
                  No technique notes yet.
                </p>
              </div>
            )}
          </div>

          <div className="md:col-span-2 space-y-5">
            {refsLoading ? (
              <div>
                <h4 className="text-h4 text-text-primary mb-3">References</h4>
                <Skeleton className="h-24 w-full" />
              </div>
            ) : (
              <ReferencesSection
                references={references}
                onAdd={handleAddRef}
                onUpdate={handleUpdateRef}
                onDelete={handleDeleteRef}
              />
            )}

            <div className="border-t border-border-subtle pt-4">
              <h4 className="text-h4 text-text-primary mb-3">Your stats</h4>
              <dl className="space-y-2 text-body-sm">
                <div className="flex justify-between">
                  <dt className="text-text-secondary">Personal best</dt>
                  <dd className="text-text-primary tabular-nums">-</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-text-secondary">Last performed</dt>
                  <dd className="text-text-primary">-</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-text-secondary">Total sessions</dt>
                  <dd className="text-text-primary tabular-nums">0</dd>
                </div>
              </dl>
              <p className="text-caption text-text-muted mt-2">
                Stats come alive after your first logged workout.
              </p>
            </div>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleConfirmDeleteExercise}
        title={'Delete "' + exercise.name + '"?'}
        description="This removes the exercise and its references. This can't be undone."
        confirmLabel="Delete exercise"
      />
    </>
  );
}
