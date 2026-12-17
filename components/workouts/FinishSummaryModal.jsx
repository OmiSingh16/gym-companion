'use client';

import { useState } from 'react';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Textarea from '@/components/ui/Textarea';
import { formatNumber } from '@/lib/utils';

function formatDuration(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return h + ' h ' + m + ' m';
  return m + ' m ' + s + ' s';
}

export default function FinishSummaryModal({
  open,
  onClose,
  onSave,
  elapsedSec,
  totalSetsCompleted,
  totalVolume,
  workoutName,
}) {
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave({
        durationMinutes: Math.max(1, Math.round(elapsedSec / 60)),
        totalVolume: totalVolume,
        notes,
      });
      setNotes('');
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Workout complete"
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleSave} loading={saving}>
            Save workout
          </Button>
        </>
      }
    >
      <p className="text-body text-text-secondary mb-5">
        Nice work on {workoutName || 'your workout'}.
      </p>

      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="bg-bg-secondary rounded-md p-3">
          <p className="text-caption text-text-muted">Duration</p>
          <p className="text-stat-sm text-text-primary tabular-nums mt-1">
            {formatDuration(elapsedSec)}
          </p>
        </div>
        <div className="bg-bg-secondary rounded-md p-3">
          <p className="text-caption text-text-muted">Sets</p>
          <p className="text-stat-sm text-text-primary tabular-nums mt-1">
            {totalSetsCompleted}
          </p>
        </div>
        <div className="bg-bg-secondary rounded-md p-3">
          <p className="text-caption text-text-muted">Volume</p>
          <p className="text-stat-sm text-text-primary tabular-nums mt-1">
            {formatNumber(totalVolume)} kg
          </p>
        </div>
      </div>

      <Textarea
        label="Notes (optional)"
        placeholder="How did it feel?"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        rows={2}
        surface="modal"
      />
    </Modal>
  );
}
