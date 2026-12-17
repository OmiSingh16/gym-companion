'use client';

import { useState } from 'react';
import { ClipboardList, Plus, Trash2, Check } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import EmptyState from '@/components/ui/EmptyState';
import IconButton from '@/components/ui/IconButton';
import { formatNumber } from '@/lib/utils';

export default function TemplateModal({
  open,
  onClose,
  templates,
  onApply,
  onDelete,
  onSaveCurrent,
  hasCurrentEntries,
}) {
  const [mode, setMode] = useState('pick'); // 'pick' | 'save'
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [applying, setApplying] = useState(null);

  const handleSave = async () => {
    if (!name.trim()) return;
    setSaving(true);
    try {
      await onSaveCurrent(name.trim());
      setName('');
      setMode('pick');
    } finally {
      setSaving(false);
    }
  };

  const handleApply = async (tpl) => {
    setApplying(tpl.id);
    try {
      const count = await onApply(tpl.id);
      onClose();
    } finally {
      setApplying(null);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Meal templates"
      size="md"
      footer={
        mode === 'save' ? (
          <>
            <Button variant="ghost" onClick={() => setMode('pick')} disabled={saving}>
              Back
            </Button>
            <Button onClick={handleSave} loading={saving} disabled={!name.trim()}>
              Save template
            </Button>
          </>
        ) : (
          <>
            <Button variant="ghost" onClick={onClose}>
              Close
            </Button>
            {hasCurrentEntries && (
              <Button icon={Plus} onClick={() => setMode('save')}>
                Save today as template
              </Button>
            )}
          </>
        )
      }
    >
      {mode === 'save' ? (
        <div>
          <p className="text-body-sm text-text-secondary mb-4">
            Save all of today&apos;s entries as a reusable template. You can apply it to any day.
          </p>
          <Input
            label="Template name"
            required
            placeholder="e.g., High protein day"
            value={name}
            onChange={(e) => setName(e.target.value)}
            surface="modal"
            autoFocus
          />
        </div>
      ) : (
        <>
          {templates.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="No templates yet"
              description="Save a day's meals as a template to reuse them quickly."
              compact
            />
          ) : (
            <ul className="space-y-2">
              {templates.map((tpl) => {
                const items = tpl.items || [];
                const kcal = items.reduce((sum, it) => sum + (Number(it.calories) || 0), 0);
                const mealCounts = {};
                for (const it of items) {
                  mealCounts[it.meal_name] = (mealCounts[it.meal_name] || 0) + 1;
                }
                const mealSummary = Object.entries(mealCounts)
                  .map(([m, c]) => m + ' (' + c + ')')
                  .join(' · ');

                return (
                  <li key={tpl.id} className="bg-bg-card border border-border rounded-md p-3">
                    <div className="flex items-start gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="text-body text-text-primary font-medium truncate">
                          {tpl.name}
                        </p>
                        <p className="text-caption text-text-muted mt-1">
                          {items.length} item{items.length !== 1 ? 's' : ''} ·{' '}
                          {formatNumber(kcal)} kcal
                        </p>
                        <p className="text-caption text-text-muted mt-0.5 truncate">
                          {mealSummary}
                        </p>
                      </div>
                      <IconButton
                        icon={Trash2}
                        label="Delete template"
                        size="sm"
                        onClick={() => onDelete(tpl.id)}
                      />
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleApply(tpl)}
                        loading={applying === tpl.id}
                      >
                        Apply
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </Modal>
  );
}
