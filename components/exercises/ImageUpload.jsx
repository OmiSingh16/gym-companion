'use client';

import { useRef, useState } from 'react';
import { Upload, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import Button from '@/components/ui/Button';
import { uploadToImageKit } from '@/lib/imagekit/upload';

export default function ImageUpload({ value, onChange, label = 'Thumbnail (optional)' }) {
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async (file) => {
    if (!file) return;
    setError('');
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be under 5 MB');
      return;
    }
    setUploading(true);
    try {
      const res = await uploadToImageKit(file, { folder: '/gym-companion/exercises' });
      onChange(res.url);
    } catch (e) {
      setError(e.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="w-full">
      {label && (
        <label className="block text-body-sm font-medium text-text-primary mb-1.5">
          {label}
        </label>
      )}

      {value ? (
        <div className="flex items-start gap-3">
          <div className="relative w-32 h-20 rounded-md overflow-hidden border border-border bg-bg-secondary shrink-0">
            <img src={value} alt="Thumbnail preview" className="w-full h-full object-cover" />
          </div>
          <div className="flex-1 flex flex-col gap-2">
            <p className="text-caption text-text-muted break-all">{value}</p>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" onClick={() => fileRef.current?.click()}>
                Replace
              </Button>
              <Button size="sm" variant="ghost" onClick={() => onChange(null)}>
                Remove
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="w-full h-24 rounded-md border border-dashed border-border-strong bg-bg-card hover:bg-bg-hover transition-colors duration-[120ms] flex flex-col items-center justify-center gap-1 text-text-secondary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {uploading ? (
            <>
              <Loader2 size={20} className="animate-spin text-text-muted" />
              <span className="text-body-sm">Uploading...</span>
            </>
          ) : (
            <>
              <div className="flex items-center gap-1.5">
                <ImageIcon size={18} strokeWidth={1.75} className="text-text-muted" />
                <Upload size={14} strokeWidth={1.75} className="text-text-muted" />
              </div>
              <span className="text-body-sm">Click to upload an image</span>
              <span className="text-caption text-text-muted">PNG / JPG · max 5 MB</span>
            </>
          )}
        </button>
      )}

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        onChange={(e) => {
          handleFile(e.target.files?.[0]);
          e.target.value = '';
        }}
        className="hidden"
      />

      {error && (
        <p className="mt-1.5 text-caption text-error">{error}</p>
      )}
    </div>
  );
}