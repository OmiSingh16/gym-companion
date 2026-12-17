'use client';

import { useState } from 'react';
import { Plus, Link2 } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { validateReference } from '@/lib/validation';
import { detectPlatform } from '@/lib/utils';
import { useToast } from '@/providers/ToastProvider';
import ReferenceCard from './ReferenceCard';
import ImageUpload from './ImageUpload';

export default function ReferencesSection({ references, onAdd, onUpdate, onDelete }) {
  const { toast } = useToast();
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [previewId, setPreviewId] = useState(null);
  const [form, setForm] = useState({ url: '', title: '', note: '', thumbnail_url: null });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setForm({ url: '', title: '', note: '', thumbnail_url: null });
    setErrors({});
    setAdding(false);
    setEditingId(null);
  };

  const startEdit = (ref) => {
    setForm({
      url: ref.url,
      title: ref.title || '',
      note: ref.note || '',
      thumbnail_url: ref.thumbnail_url || null,
    });
    setEditingId(ref.id);
    setAdding(false);
    setErrors({});
  };

  const handleSave = async () => {
    const e = validateReference(form);
    if (Object.keys(e).length > 0) {
      setErrors(e);
      return;
    }
    setSaving(true);
    try {
      const payload = {
        url: form.url.trim(),
        title: form.title.trim() || null,
        note: form.note.trim() || null,
        platform: detectPlatform(form.url),
        thumbnail_url: form.thumbnail_url || null,
      };
      if (editingId) {
        await onUpdate(editingId, payload);
        toast({ title: 'Reference updated', variant: 'success' });
      } else {
        await onAdd(payload);
        toast({ title: 'Reference added', variant: 'success' });
      }
      resetForm();
    } catch (err) {
      toast({ title: 'Could not save reference', description: err.message, variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (ref) => {
    try {
      await onDelete(ref.id);
      toast({ title: 'Reference removed', variant: 'info' });
    } catch (err) {
      toast({ title: 'Could not remove reference', description: err.message, variant: 'error' });
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-h4 text-text-primary">References</h4>
        {!adding && !editingId && (
          <Button variant="ghost" size="sm" icon={Plus} onClick={() => { setAdding(true); setErrors({}); }}>
            Add link
          </Button>
        )}
      </div>

      {(adding || editingId) && (
        <div className="bg-bg-secondary border border-border rounded-md p-3 mb-3 space-y-3">
          <Input
            label="URL"
            required
            placeholder="https://instagram.com/reel/..."
            value={form.url}
            onChange={(e) => {
              setForm((f) => ({ ...f, url: e.target.value }));
              if (errors.url) setErrors((er) => ({ ...er, url: undefined }));
            }}
            error={errors.url}
            surface="card"
            autoFocus
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Input
              label="Title (optional)"
              placeholder="e.g., Proper form tutorial"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              surface="card"
            />
            <Input
              label="Note (optional)"
              placeholder="e.g., 0:14 - elbow position"
              value={form.note}
              onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
              surface="card"
            />
          </div>
          <ImageUpload
            label="Thumbnail (optional)"
            value={form.thumbnail_url}
            onChange={(url) => setForm((f) => ({ ...f, thumbnail_url: url }))}
          />
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="ghost" onClick={resetForm} disabled={saving}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleSave} loading={saving}>
              {editingId ? 'Save' : 'Add link'}
            </Button>
          </div>
        </div>
      )}

      {references.length === 0 && !adding && !editingId && (
        <div className="text-center py-6">
          <Link2 size={24} strokeWidth={1.75} className="text-text-muted mx-auto mb-2" />
          <p className="text-body text-text-primary font-medium">No references yet</p>
          <p className="text-body-sm text-text-secondary mt-1 max-w-xs mx-auto">
            Paste an Instagram Reel or YouTube link to remember proper form.
          </p>
          <Button variant="ghost" size="sm" icon={Plus} onClick={() => setAdding(true)} className="mt-3">
            Add link
          </Button>
        </div>
      )}

      {references.length > 0 && (
        <div className="space-y-2">
          {references.map((ref) => (
            <ReferenceCard
              key={ref.id}
              reference={ref}
              onEdit={startEdit}
              onDelete={handleDelete}
              previewing={previewId === ref.id}
              onTogglePreview={() => setPreviewId(previewId === ref.id ? null : ref.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
