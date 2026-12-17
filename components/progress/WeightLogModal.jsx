'use client';

import { useState, useEffect } from 'react';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { toISODate } from '@/lib/utils';

export default function WeightLogModal({
  open,
  onClose,
  onSave,
  entry = null,
  onSaveMeasurements,
  defaultDate = null,
}) {
  const today = toISODate();
  const [form, setForm] = useState({
    date: today,
    weight_kg: '',
    note: '',
  });
  const [measurements, setMeasurements] = useState({
    chest_cm: '',
    waist_cm: '',
    hips_cm: '',
    arms_cm: '',
    thighs_cm: '',
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [showMeasurements, setShowMeasurements] = useState(false);

  useEffect(() => {
    if (open) {
      if (entry) {
        setForm({
          date: entry.date,
          weight_kg: String(entry.weight_kg || ''),
          note: entry.note || '',
        });
      } else {
        setForm({
          date: defaultDate || today,
          weight_kg: '',
          note: '',
        });
      }
      setMeasurements({ chest_cm: '', waist_cm: '', hips_cm: '', arms_cm: '', thighs_cm: '' });
      setErrors({});
      setShowMeasurements(false);
    }
  }, [open, entry, defaultDate, today]);

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const handleSubmit = async () => {
    const e = {};
    if (!form.weight_kg || isNaN(Number(form.weight_kg))) {
      e.weight_kg = 'Enter a valid weight';
    } else if (Number(form.weight_kg) < 20 || Number(form.weight_kg) > 400) {
      e.weight_kg = 'Between 20 and 400 kg';
    }
    if (Object.keys(e).length > 0) {
      setErrors(e);
      return;
    }

    setSaving(true);
    try {
      await onSave({
        date: form.date,
        weight_kg: Number(form.weight_kg),
        note: form.note.trim() || null,
      });
      if (showMeasurements && onSaveMeasurements) {
        const hasAny = Object.values(measurements).some((v) => v && Number(v) > 0);
        if (hasAny) {
          await onSaveMeasurements({
            date: form.date,
            chest_cm: measurements.chest_cm ? Number(measurements.chest_cm) : null,
            waist_cm: measurements.waist_cm ? Number(measurements.waist_cm) : null,
            hips_cm: measurements.hips_cm ? Number(measurements.hips_cm) : null,
            arms_cm: measurements.arms_cm ? Number(measurements.arms_cm) : null,
            thighs_cm: measurements.thighs_cm ? Number(measurements.thighs_cm) : null,
          });
        }
      }
      onClose();
    } catch (err) {
      setErrors({ _form: err.message || 'Failed to save' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={entry ? 'Edit weight entry' : 'Log weight'}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button onClick={handleSubmit} loading={saving}>
            {entry ? 'Save changes' : 'Log weight'}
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
          label="Date"
          type="date"
          value={form.date}
          onChange={(e) => set('date', e.target.value)}
          surface="modal"
          max={today}
        />

        <Input
          label="Weight"
          required
          type="number"
          step="0.1"
          placeholder="82.4"
          value={form.weight_kg}
          onChange={(e) => set('weight_kg', e.target.value)}
          error={errors.weight_kg}
          trailingUnit="kg"
          surface="modal"
          autoFocus
        />

        <Input
          label="Note (optional)"
          placeholder="Morning, after coffee..."
          value={form.note}
          onChange={(e) => set('note', e.target.value)}
          surface="modal"
        />

        {!entry && onSaveMeasurements && (
          <div className="pt-2 border-t border-border-subtle">
            <button
              type="button"
              onClick={() => setShowMeasurements(!showMeasurements)}
              className="text-body-sm text-info hover:underline"
            >
              {showMeasurements ? 'Hide measurements' : '+ Add measurements (optional)'}
            </button>
            {showMeasurements && (
              <div className="mt-3 space-y-2">
                <p className="text-caption text-text-muted">
                  Chest, waist, hips, arms, thighs — all in cm
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <Input label="Chest" type="number" placeholder="0" value={measurements.chest_cm} onChange={(e) => setMeasurements((m) => ({ ...m, chest_cm: e.target.value }))} trailingUnit="cm" surface="modal" />
                  <Input label="Waist" type="number" placeholder="0" value={measurements.waist_cm} onChange={(e) => setMeasurements((m) => ({ ...m, waist_cm: e.target.value }))} trailingUnit="cm" surface="modal" />
                  <Input label="Hips" type="number" placeholder="0" value={measurements.hips_cm} onChange={(e) => setMeasurements((m) => ({ ...m, hips_cm: e.target.value }))} trailingUnit="cm" surface="modal" />
                  <Input label="Arms" type="number" placeholder="0" value={measurements.arms_cm} onChange={(e) => setMeasurements((m) => ({ ...m, arms_cm: e.target.value }))} trailingUnit="cm" surface="modal" />
                  <Input label="Thighs" type="number" placeholder="0" value={measurements.thighs_cm} onChange={(e) => setMeasurements((m) => ({ ...m, thighs_cm: e.target.value }))} trailingUnit="cm" surface="modal" />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
