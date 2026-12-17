'use client';

import { useState, useEffect } from 'react';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

export default function TargetsModal({ open, onClose, onSave, targets }) {
  const [form, setForm] = useState({
    calories: '',
    protein_g: '',
    carbs_g: '',
    fat_g: '',
    water_ml: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open && targets) {
      setForm({
        calories: String(targets.calories || 2200),
        protein_g: String(targets.protein_g || 150),
        carbs_g: String(targets.carbs_g || 250),
        fat_g: String(targets.fat_g || 70),
        water_ml: String(targets.water_ml || 3000),
      });
    }
  }, [open, targets]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave({
        calories: Number(form.calories) || 2200,
        protein_g: Number(form.protein_g) || 150,
        carbs_g: Number(form.carbs_g) || 250,
        fat_g: Number(form.fat_g) || 70,
        water_ml: Number(form.water_ml) || 3000,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Daily targets"
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button onClick={handleSave} loading={saving}>Save targets</Button>
        </>
      }
    >
      <p className="text-body-sm text-text-secondary mb-4">
        Set your own goals. These are personal and not medical advice.
      </p>
      <div className="space-y-3">
        <Input label="Calories" type="number" value={form.calories} onChange={(e) => set('calories', e.target.value)} trailingUnit="kcal" surface="modal" />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Protein" type="number" value={form.protein_g} onChange={(e) => set('protein_g', e.target.value)} trailingUnit="g" surface="modal" />
          <Input label="Carbs" type="number" value={form.carbs_g} onChange={(e) => set('carbs_g', e.target.value)} trailingUnit="g" surface="modal" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input label="Fat" type="number" value={form.fat_g} onChange={(e) => set('fat_g', e.target.value)} trailingUnit="g" surface="modal" />
          <Input label="Water" type="number" value={form.water_ml} onChange={(e) => set('water_ml', e.target.value)} trailingUnit="ml" surface="modal" />
        </div>
      </div>
    </Modal>
  );
}
