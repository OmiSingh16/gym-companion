'use client';

import { useEffect, useState } from 'react';
import { AlertTriangle, AlertCircle } from 'lucide-react';
import Modal from './Modal';
import Button from './Button';
import Input from './Input';

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  tone = 'destructive', // 'destructive' | 'warning'
  highImpact = false,
  highImpactKeyword = 'RESET',
}) {
  const [typed, setTyped] = useState('');

  useEffect(() => {
    if (open) setTyped('');
  }, [open]);

  const Icon = tone === 'warning' ? AlertTriangle : AlertCircle;
  const canConfirm = !highImpact || typed === highImpactKeyword;

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      title={
        <span className="flex items-center gap-2">
          <Icon size={20} className={tone === 'warning' ? 'text-warning' : 'text-error'} />
          {title}
        </span>
      }
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            {cancelLabel}
          </Button>
          <Button
            variant="destructive-solid"
            disabled={!canConfirm}
            onClick={() => {
              onConfirm?.();
              onClose?.();
            }}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p className="text-body text-text-secondary">{description}</p>
      {highImpact && (
        <div className="mt-4">
          <Input
            label={`Type ${highImpactKeyword} to confirm`}
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder={highImpactKeyword}
            autoComplete="off"
            surface="modal"
          />
        </div>
      )}
    </Modal>
  );
}