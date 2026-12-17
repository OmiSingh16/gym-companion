
'use client';

import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';

export default function DangerZone({ onResetAll, onResetDemo }) {
  const [resetOpen, setResetOpen] = useState(false);
  const [typed, setTyped] = useState('');
  const [resetting, setResetting] = useState(false);

  const canReset = typed === 'RESET';

  const handleReset = async () => {
    setResetting(true);
    try {
      await onResetAll();
      setResetOpen(false);
      setTyped('');
    } finally {
      setResetting(false);
    }
  };

  return (
    <>
      <Card className="border-[#5A2A2E]">
        <h3 className="text-h3 text-text-primary mb-1">Danger zone</h3>
        <p className="text-body-sm text-text-secondary mb-4">
          Irreversible actions. Be careful.
        </p>

        <div className="divide-y divide-border-subtle">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 py-4">
            <div>
              <p className="text-body text-text-primary font-medium">Reset local data</p>
              <p className="text-body-sm text-text-secondary mt-1">
                Permanently deletes all exercises, workouts, meals, and progress on this device.
              </p>
            </div>
            <Button
              variant="destructive"
              onClick={() => setResetOpen(true)}
              className="md:shrink-0"
            >
              Reset all data
            </Button>
          </div>

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 py-4">
            <div>
              <p className="text-body text-text-primary font-medium">Re-seed demo data</p>
              <p className="text-body-sm text-text-secondary mt-1">
                Re-run demo data seeding on next launch. Only adds if library is empty.
              </p>
            </div>
            <Button
              variant="secondary"
              onClick={onResetDemo}
              className="md:shrink-0"
            >
              Re-seed demo
            </Button>
          </div>
        </div>
      </Card>

      <Modal
        open={resetOpen}
        onClose={() => !resetting && setResetOpen(false)}
        size="sm"
        title={
          <span className="flex items-center gap-2">
            <AlertTriangle size={20} className="text-error" />
            Reset all data?
          </span>
        }
        footer={
          <>
            <Button variant="ghost" onClick={() => setResetOpen(false)} disabled={resetting}>
              Cancel
            </Button>
            <Button
              variant="destructive-solid"
              disabled={!canReset || resetting}
              loading={resetting}
              onClick={handleReset}
            >
              Reset all data
            </Button>
          </>
        }
      >
        <p className="text-body text-text-secondary mb-4">
          This will delete all your exercises, workouts, meals, weight entries, and settings.
          This can&apos;t be undone.
        </p>
        <Input
          label="Type RESET to confirm"
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          placeholder="RESET"
          autoComplete="off"
          surface="modal"
        />
      </Modal>
    </>
  );
}
