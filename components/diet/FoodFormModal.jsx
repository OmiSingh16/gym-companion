'use client';

import { useState, useEffect } from 'react';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Switch from '@/components/ui/Switch';
import { MEAL_NAMES, FOOD_UNITS } from '@/lib/constants';
import { kcalFromMacros } from '@/lib/utils';

const EMPTY = {
  food_name: '',
  amount: '',
  unit: 'g',
  calories: '',
  protein_g: '',
  carbs_g: '',
  fat_g: '',
  eaten: true,
};

function toForm(entry) {
  if (!entry) return EMPTY;
  return {
    food_name: entry.food_name || '',
    amount: entry.amount != null ? String(entry.amount) : '',
    unit: entry.unit || 'g',
    calories: entry.calories != null ? String(entry.calories) : '',
    protein_g: entry.protein_g != null ? String(entry.protein_g) : '',
    carbs_g: entry.carbs_g != null ? String(entry.carbs_g) : '',
    fat_g: entry.fat_g != null ? String(entry.fat_g) : '',
    eaten: entry.eaten !== false,
  };
}

export default function FoodFormModal({
  open,
  onClose,
  onSave,
  entry = null,
  mealName,
  dateISO,
  mode = 'create',
}) {
  const [form, setForm] = useState(toForm(entry));
  const [autoCalc, setAutoCalc] = useState(false);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(toForm(entry));
      setErrors({});
      setAutoCalc(false);
    }
  }, [open, entry]);

  const set = (key, val) => {
    setForm((f) => ({ ...f, [key]: val }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
  };

  // Auto-calc calories from macros (4/4/9 rule)
  const calcKcal = () => {
    const p = Number(form.protein_g) || 0;
    const c = Number(form.carbs_g) || 0;
    const f = Number(form.fat_g) || 0;
    return kcalFromMacros({ protein: p, carbs: c, fat: f });
  };

  const handleSubmit = async () => {
    const e = {};
    if (!form.food_name.trim()) e.food_name = 'Food name is required';
    if (form.calories !== '' && form.calories != null) {
      const c = Number(form.calories);
      if (Number.isNaN(c) || c < 0 || c > 5000) e.calories = 'Enter 0-5000';
    }
    for (const k of ['protein_g', 'carbs_g', 'fat_g']) {
      if (form[k] !== '' && form[k] != null) {
        const v = Number(form[k]);
        if (Number.isNaN(v) || v < 0 || v > 500) e[k] = 'Enter 0-500';
      }
    }
    if (Object.keys(e).length > 0) {
      setErrors(e);
      return;
    }

    setSaving(true);
    try {
      const calories = form.calories === ''
        ? (autoCalc ? calcKcal() : 0)
        : Number(form.calories);

      const payload = {
        meal_name: mealName || entry?.meal_name || 'Breakfast',
        food_name: form.food_name.trim(),
        amount: form.amount === '' ? null : Number(form.amount),
        unit: form.unit,
        calories,
        protein_g: Number(form.protein_g) || 0,
        carbs_g: Number(form.carbs_g) || 0,
        fat_g: Number(form.fat_g) || 0,
        eaten: form.eaten,
      };
      await onSave(payload);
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
      title={mode === 'edit' ? 'Edit food' : 'Add food'}
      size="md"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} loading={saving}>
            {mode === 'edit' ? 'Save changes' : 'Add food'}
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
          label="Food name"
          required
          placeholder="e.g., Chicken breast"
          value={form.food_name}
          onChange={(e) => set('food_name', e.target.value)}
          error={errors.food_name}
          surface="modal"
          autoFocus
        />

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Amount"
            type="number"
            placeholder="150"
            value={form.amount}
            onChange={(e) => set('amount', e.target.value)}
            surface="modal"
          />
          <Select
            label="Unit"
            value={form.unit}
            onChange={(e) => set('unit', e.target.value)}
            options={FOOD_UNITS.map((u) => ({ value: u, label: u }))}
            surface="modal"
          />
        </div>

        <div className="pt-2 border-t border-border-subtle">
          <div className="flex items-center justify-between mb-3">
            <p className="text-body-sm text-text-primary font-medium">Nutrition</p>
            <Switch
              label="Auto-calc kcal"
              checked={autoCalc}
              onChange={(e) => {
                setAutoCalc(e.target.checked);
                if (e.target.checked) {
                  setForm((f) => ({ ...f, calories: String(calcKcal()) }));
                }
              }}
            />
          </div>

          <Input
            label="Calories"
            type="number"
            placeholder="0"
            value={form.calories}
            onChange={(e) => set('calories', e.target.value)}
            error={errors.calories}
            trailingUnit="kcal"
            surface="modal"
            disabled={autoCalc}
          />

          <div className="grid grid-cols-3 gap-3 mt-3">
            <Input
              label="Protein"
              type="number"
              placeholder="0"
              value={form.protein_g}
              onChange={(e) => {
                set('protein_g', e.target.value);
                if (autoCalc) {
                  const p = Number(e.target.value) || 0;
                  const c = Number(form.carbs_g) || 0;
                  const f = Number(form.fat_g) || 0;
                  setForm((fr) => ({
                    ...fr,
                    protein_g: e.target.value,
                    calories: String(kcalFromMacros({ protein: p, carbs: c, fat: f })),
                  }));
                }
              }}
              error={errors.protein_g}
              trailingUnit="g"
              surface="modal"
            />
            <Input
              label="Carbs"
              type="number"
              placeholder="0"
              value={form.carbs_g}
              onChange={(e) => {
                set('carbs_g', e.target.value);
                if (autoCalc) {
                  const p = Number(form.protein_g) || 0;
                  const c = Number(e.target.value) || 0;
                  const f = Number(form.fat_g) || 0;
                  setForm((fr) => ({
                    ...fr,
                    carbs_g: e.target.value,
                    calories: String(kcalFromMacros({ protein: p, carbs: c, fat: f })),
                  }));
                }
              }}
              error={errors.carbs_g}
              trailingUnit="g"
              surface="modal"
            />
            <Input
              label="Fat"
              type="number"
              placeholder="0"
              value={form.fat_g}
              onChange={(e) => {
                set('fat_g', e.target.value);
                if (autoCalc) {
                  const p = Number(form.protein_g) || 0;
                  const c = Number(form.carbs_g) || 0;
                  const f = Number(e.target.value) || 0;
                  setForm((fr) => ({
                    ...fr,
                    fat_g: e.target.value,
                    calories: String(kcalFromMacros({ protein: p, carbs: c, fat: f })),
                  }));
                }
              }}
              error={errors.fat_g}
              trailingUnit="g"
              surface="modal"
            />
          </div>
        </div>

        <div className="pt-2 border-t border-border-subtle">
          <Switch
            label="Mark as eaten"
            checked={form.eaten}
            onChange={(e) => set('eaten', e.target.checked)}
          />
        </div>
      </div>
    </Modal>
  );
}
