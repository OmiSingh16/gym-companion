
'use client';

import { useRef, useState } from 'react';
import { Download, Upload } from 'lucide-react';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import { useToast } from '@/providers/ToastProvider';

export default function ImportExport({ onExport, onImport }) {
  const { toast } = useToast();
  const fileRef = useRef(null);
  const [pendingFile, setPendingFile] = useState(null);
  const [mode, setMode] = useState('replace');
  const [importing, setImporting] = useState(false);
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
      const data = await onExport();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const date = new Date().toISOString().slice(0, 10);
      a.download = `gym-companion-backup-${date}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast({ title: 'Backup downloaded', variant: 'success' });
    } catch (e) {
      toast({ title: 'Export failed', description: e.message, variant: 'error' });
    } finally {
      setExporting(false);
    }
  };

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const json = JSON.parse(ev.target.result);
        if (!json.tables) throw new Error('Missing tables');
        setPendingFile(json);
        setMode('replace');
      } catch (err) {
        toast({ title: 'Invalid backup file', description: err.message, variant: 'error' });
      }
    };
    reader.readAsText(file);
  };

  const handleConfirmImport = async () => {
    if (!pendingFile) return;
    setImporting(true);
    try {
      await onImport(pendingFile, mode);
      toast({ title: 'Data imported', variant: 'success' });
      setPendingFile(null);
    } catch (e) {
      toast({ title: 'Import failed', description: e.message, variant: 'error' });
    } finally {
      setImporting(false);
    }
  };

  // Preview counts
  const preview = pendingFile ? (
    Object.entries(pendingFile.tables)
      .filter(([, arr]) => arr && arr.length > 0)
      .map(([t, arr]) => t + ' (' + arr.length + ')')
      .join(' · ')
  ) : '';

  return (
    <>
      <div className="flex gap-2 flex-wrap">
        <Button
          variant="secondary"
          icon={Download}
          onClick={handleExport}
          loading={exporting}
        >
          Export data
        </Button>
        <Button
          variant="secondary"
          icon={Upload}
          onClick={() => fileRef.current?.click()}
        >
          Import data
        </Button>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={handleFile}
      />

      <Modal
        open={!!pendingFile}
        onClose={() => !importing && setPendingFile(null)}
        title="Import data"
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setPendingFile(null)} disabled={importing}>
              Cancel
            </Button>
            <Button onClick={handleConfirmImport} loading={importing}>
              {mode === 'replace' ? 'Replace all data' : 'Merge'}
            </Button>
          </>
        }
      >
        <p className="text-body text-text-secondary mb-4">
          Choose how to import this backup. Replace will delete your current data first.
        </p>

        <div className="bg-bg-secondary rounded-md p-3 mb-4">
          <p className="text-caption text-text-muted mb-1">File contents</p>
          <p className="text-body-sm text-text-secondary break-words">{preview || 'No data'}</p>
        </div>

        <div className="space-y-2">
          <label className="flex items-start gap-2 cursor-pointer">
            <input
              type="radio"
              name="import-mode"
              value="replace"
              checked={mode === 'replace'}
              onChange={(e) => setMode(e.target.value)}
              className="mt-1"
            />
            <div>
              <p className="text-body text-text-primary font-medium">Replace all</p>
              <p className="text-caption text-text-muted">
                Delete current data and insert the file&apos;s data.
              </p>
            </div>
          </label>
          <label className="flex items-start gap-2 cursor-pointer">
            <input
              type="radio"
              name="import-mode"
              value="merge"
              checked={mode === 'merge'}
              onChange={(e) => setMode(e.target.value)}
              className="mt-1"
            />
            <div>
              <p className="text-body text-text-primary font-medium">Merge</p>
              <p className="text-caption text-text-muted">
                Keep existing data and add the file&apos;s data (skip duplicates).
              </p>
            </div>
          </label>
        </div>
      </Modal>
    </>
  );
}
