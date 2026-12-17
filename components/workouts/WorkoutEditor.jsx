'use client';

import { useState, useEffect } from 'react';
import { Plus, X, ArrowUp, ArrowDown } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Textarea from '@/components/ui/Textarea';
import Stepper from '@/components/ui/Stepper';
import IconButton from '@/components/ui/IconButton';
import { DAYS, MUSCLE_GROUPS } from '@/lib/constants';
import ExercisePicker from './ExercisePicker';

function initRows(existingRows, exerciseMap) {
  return (existingRows || []).map((r) => ({
    exercise_id: r.exercise_id,
    name: exerciseMap?.[r.exercise_id]?.name || 'Exercise',
    muscle_group: exerciseMap?.[r.exercise_id]?.muscle_group || '',
    sets: r.sets || 3,
    reps: r.reps || '10',
    weight_kg: r.weight_kg ?? '',
    rest_seconds: r.rest_seconds || 60,
  }));
}

export default function WorkoutEditor({
  open,
  onClose,
  onSave,
  workout = null,
  existingRows = [],
  exerciseMap = {},
  exerciseLibrary = [],
  defaultDay = null,
  onExerciseClick,
}) {
  const [name, setName] = useState('');
  const [day, setDay] = useState('');
  const [notes, setNotes] = useState('');
  const [rows, setRows] = useState([]);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (workout) {
      setName(workout.name || '');
      setDay(workout.day_of_week || '');
      setNotes(workout.notes || '');
      setRows(initRows(existingRows, exerciseMap));
    } else {
      setName('');
      setDay(defaultDay || '');
      setNotes('');
      setRows([]);
    }
    setErrors({});
  }, [open, workout, existingRows, exerciseMap, defaultDay]);

  const updateRow = (idx, key, val) => {
    setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, [key]: val } : r)));
  };

  const removeRow = (idx) => {
    setRows((prev) => prev.filter((_, i) => i !== idx));
  };

  const moveRow = (idx, dir) => {
    setRows((prev) => {
      const next = [...prev];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const handleAddExercises = (picked) => {
    const additions = picked.map((ex) => ({
      exercise_id: ex.id,
      name: ex.name,
      muscle_group: ex.muscle_group,
      sets: 3,
      reps: '10',
      weight_kg: '',
      rest_seconds: 60,
    }));
    setRows((prev) => [...prev, ...additions]);
  };

  const validate = () => {
    const e = {};
    if (!name.trim()) e.name = 'Name is required';
    if (rows.length === 0) e.rows = 'Add at least one exercise';
    return e;
  };

  const handleSave = async () => {
    const e = validate();
    if (Object.keys(e).length > 0) {
      setErrors(e);
      return;
    }
    setSaving(true);
    try {
      await onSave(
        {
          name: name.trim(),
          day_of_week: day || null,
          notes: notes.trim() || null,
        },
        rows.map((r) => ({
          exercise_id: r.exercise_id,
          sets: Number(r.sets) || 3,
          reps: String(r.reps || '10'),
          weight_kg: r.weight_kg === '' ? null : Number(r.weight_kg),
          rest_seconds: Number(r.rest_seconds) || 60,
        }))
      );
      onClose();
    } catch (err) {
      setErrors({ _form: err.message || 'Failed to save' });
    } finally {
      setSaving(false);
    }
  };

  const dayOptions = [
    { value: '', label: 'Unassigned' },
    ...DAYS.map((d) => ({ value: d, label: d })),
  ];

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        title={workout ? 'Edit workout' : 'Add workout'}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={onClose} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={handleSave} loading={saving}>
              {workout ? 'Save changes' : 'Save workout'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {errors._form && (
            <div className="bg-error-subtle border border-error-border rounded-md p-3">
              <p className="text-body-sm text-error">{errors._form}</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <Input
                label="Workout name"
                required
                placeholder="e.g., Push day"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((er) => ({ ...er, name: undefined }));
                }}
                error={errors.name}
                surface="modal"
                autoFocus
              />
            </div>
            <Select
              label="Day"
              value={day}
              onChange={(e) => setDay(e.target.value)}
              options={dayOptions}
              surface="modal"
            />
          </div>

          <Textarea
            label="Notes (optional)"
            placeholder="Warm-up, focus areas, etc."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            surface="modal"
          />

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-body-sm font-medium text-text-primary">
                Exercises {rows.length > 0 && <span className="text-text-muted">({rows.length})</span>}
              </label>
              <Button
                variant="secondary"
                size="sm"
                icon={Plus}
                onClick={() => setPickerOpen(true)}
              >
                Add exercise
              </Button>
            </div>

            {errors.rows && (
              <p className="text-caption text-error mb-2">{errors.rows}</p>
            )}

            {rows.length === 0 ? (
              <div className="border border-dashed border-border-strong rounded-md p-6 text-center">
                <p className="text-body-sm text-text-secondary">
                  No exercises yet. Click &quot;Add exercise&quot; to start.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {rows.map((row, idx) => {
                  const group = MUSCLE_GROUPS.find((g) => g.id === row.muscle_group);
                  const exObj = exerciseMap?.[row.exercise_id];
                  return (
                    <div
                      key={row.exercise_id + '-' + idx}
                      className="bg-bg-secondary border border-border rounded-md p-3"
                    >
                      <div className="flex items-center gap-2 mb-2">
                        {group && (
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: 'var(' + group.token + ')' }}
                          />
                        )}
                        <button
                          type="button"
                          onClick={() => onExerciseClick && exObj && onExerciseClick(exObj)}
                          disabled={!exObj || !onExerciseClick}
                          className="text-body text-text-primary font-medium flex-1 truncate text-left hover:underline disabled:cursor-default disabled:hover:no-underline"
                        >
                          {row.name}
                        </button>
                        <div className="flex items-center gap-0.5">
                          <IconButton
                            icon={ArrowUp}
                            label="Move up"
                            size="sm"
                            onClick={() => moveRow(idx, -1)}
                            disabled={idx === 0}
                          />
                          <IconButton
                            icon={ArrowDown}
                            label="Move down"
                            size="sm"
                            onClick={() => moveRow(idx, 1)}
                            disabled={idx === rows.length - 1}
                          />
                          <IconButton
                            icon={X}
                            label="Remove"
                            size="sm"
                            onClick={() => removeRow(idx)}
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <div>
                          <label className="block text-caption text-text-muted mb-1">Sets</label>
                          <Stepper
                            value={row.sets}
                            onChange={(v) => updateRow(idx, 'sets', v)}
                            min={1}
                            max={20}
                            label="Sets"
                            size="sm"
                          />
                        </div>
                        <div>
                          <label className="block text-caption text-text-muted mb-1">Reps</label>
                          <input
                            type="text"
                            value={row.reps}
                            onChange={(e) => updateRow(idx, 'reps', e.target.value)}
                            placeholder="8-12"
                            className="w-full h-10 px-2 rounded-md border border-border-input bg-bg-card text-body text-text-primary focus:outline-none focus:border-accent focus:shadow-focus-input"
                          />
                        </div>
                        <div>
                          <label className="block text-caption text-text-muted mb-1">Weight (kg)</label>
                          <input
                            type="number"
                            value={row.weight_kg}
                            onChange={(e) => updateRow(idx, 'weight_kg', e.target.value)}
                            placeholder="0"
                            className="w-full h-10 px-2 rounded-md border border-border-input bg-bg-card text-body text-text-primary focus:outline-none focus:border-accent focus:shadow-focus-input"
                          />
                        </div>
                        <div>
                          <label className="block text-caption text-text-muted mb-1">Rest (s)</label>
                          <input
                            type="number"
                            value={row.rest_seconds}
                            onChange={(e) => updateRow(idx, 'rest_seconds', Number(e.target.value))}
                            placeholder="60"
                            className="w-full h-10 px-2 rounded-md border border-border-input bg-bg-card text-body text-text-primary focus:outline-none focus:border-accent focus:shadow-focus-input"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </Modal>

      <ExercisePicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        exercises={exerciseLibrary}
        alreadyAdded={rows}
        onConfirm={handleAddExercises}
      />
    </>
  );
}
