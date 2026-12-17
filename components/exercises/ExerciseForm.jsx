'use client';

import { useState, useEffect } from 'react';
import { Trash2 } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import Select from '@/components/ui/Select';
import Switch from '@/components/ui/Switch';
import { MUSCLE_GROUPS, EQUIPMENT, DIFFICULTY } from '@/lib/constants';
import TagInput from './TagInput';
import ImageUpload from './ImageUpload';

const EMPTY = {
  name: '',
  muscle_group: '',
  secondary_muscles: [],
  equipment: '',
  difficulty: '',
  steps_text: '',
  cues: [],
  mistakes_text: '',
  thumbnail_url: null,
  is_favorite: false,
};

function toForm(ex) {
  if (!ex) return EMPTY;
  return {
    name: ex.name || '',
    muscle_group: ex.muscle_group || '',
    secondary_muscles: ex.secondary_muscles || [],
    equipment: ex.equipment || '',
    difficulty: ex.difficulty || '',
    steps_text: (ex.steps || []).join('\n'),
    cues: ex.cues || [],
    mistakes_text: (ex.mistakes || []).join('\n'),
    thumbnail_url: ex.thumbnail_url || null,
    is_favorite: !!ex.is_favorite,
  };
}

export default function ExerciseForm({
  open,
  onClose,
  onSave,
  exercise = null,
  mode = 'create',
}) {
  const [form, setForm] = useState(toForm(exercise));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(toForm(exercise));
      setErrors({});
    }
  }, [open, exercise]);

  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    else if (form.name.length > 60) e.name = 'Max 60 characters';
    if (!form.muscle_group) e.muscle_group = 'Pick a muscle group';
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length > 0) {
      setErrors(e);
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        muscle_group: form.muscle_group,
        secondary_muscles: form.secondary_muscles.filter(Boolean),
        equipment: form.equipment || null,
        difficulty: form.difficulty || null,
        steps: form.steps_text
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        cues: form.cues.slice(0, 5),
        mistakes: form.mistakes_text
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        thumbnail_url: form.thumbnail_url || null,
        is_favorite: !!form.is_favorite,
      };
      await onSave(payload);
      onClose?.();
    } catch (err) {
      setErrors({ _form: err.message || 'Failed to save' });
    } finally {
      setSaving(false);
    }
  };

  const groupOptions = MUSCLE_GROUPS.map((g) => ({ value: g.id, label: g.label }));
  const equipmentOptions = EQUIPMENT.map((e) => ({ value: e, label: e }));
  const difficultyOptions = DIFFICULTY.map((d) => ({ value: d, label: d }));

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === 'edit' ? 'Edit exercise' : 'Add exercise'}
      size="md"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} loading={saving}>
            {mode === 'edit' ? 'Save changes' : 'Save exercise'}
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

        <Input
          label="Name"
          required
          placeholder="e.g., Barbell Bench Press"
          value={form.name}
          onChange={(e) => set('name', e.target.value)}
          error={errors.name}
          maxLength={60}
          surface="modal"
          autoFocus
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select
            label="Muscle group"
            required
            value={form.muscle_group}
            onChange={(e) => set('muscle_group', e.target.value)}
            options={groupOptions}
            placeholder="Select group"
            error={errors.muscle_group}
            surface="modal"
          />
          <Select
            label="Secondary muscles"
            value={form.secondary_muscles[0] || ''}
            onChange={(e) => set('secondary_muscles', e.target.value ? [e.target.value] : [])}
            options={[{ value: '', label: 'None' }, ...groupOptions]}
            surface="modal"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select
            label="Equipment"
            value={form.equipment}
            onChange={(e) => set('equipment', e.target.value)}
            options={[{ value: '', label: 'Select equipment' }, ...equipmentOptions]}
            surface="modal"
          />
          <Select
            label="Difficulty"
            value={form.difficulty}
            onChange={(e) => set('difficulty', e.target.value)}
            options={[{ value: '', label: 'Select difficulty' }, ...difficultyOptions]}
            surface="modal"
          />
        </div>

        <Textarea
          label="How to perform"
          helper="One step per line. We'll number them."
          placeholder={'1. Lie flat on a bench...\n2. Grip the bar...'}
          value={form.steps_text}
          onChange={(e) => set('steps_text', e.target.value)}
          rows={5}
          surface="modal"
        />

        <TagInput
          label="Key cues"
          value={form.cues}
          onChange={(tags) => set('cues', tags)}
          maxTags={5}
          placeholder="Type a cue and press Enter..."
          helper="Short coaching reminders, up to 5"
        />

        <Textarea
          label="Common mistakes"
          placeholder={'One mistake per line'}
          value={form.mistakes_text}
          onChange={(e) => set('mistakes_text', e.target.value)}
          rows={3}
          surface="modal"
        />

        <ImageUpload
          value={form.thumbnail_url}
          onChange={(url) => set('thumbnail_url', url)}
        />

        <div className="pt-2 border-t border-border-subtle">
          <Switch
            label="Mark as favorite"
            checked={form.is_favorite}
            onChange={(e) => set('is_favorite', e.target.checked)}
          />
        </div>
      </div>
    </Modal>
  );
}