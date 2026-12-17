'use client';

import { useState } from 'react';
import { ExternalLink, Copy, Pencil, Trash2, Check, Play } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import IconButton from '@/components/ui/IconButton';
import { hostFromUrl } from '@/lib/utils';

const PLATFORM_META = {
  instagram: { label: 'Instagram', icon: Play, tone: 'info' },
  youtube: { label: 'YouTube', icon: Play, tone: 'error' },
  other: { label: 'Link', icon: ExternalLink, tone: 'neutral' },
};

function toYouTubeEmbed(url) {
  try {
    const u = new URL(url);
    let id = '';
    if (u.hostname.includes('youtu.be')) {
      id = u.pathname.slice(1);
    } else if (u.hostname.includes('youtube.com')) {
      id = u.searchParams.get('v') || u.pathname.split('/').pop() || '';
    }
    return 'https://www.youtube.com/embed/' + id;
  } catch {
    return '';
  }
}

export default function ReferenceCard({ reference, onEdit, onDelete, previewing, onTogglePreview }) {
  const [copied, setCopied] = useState(false);
  const meta = PLATFORM_META[reference.platform] || PLATFORM_META.other;
  const PlatformIcon = meta.icon;
  const host = hostFromUrl(reference.url);
  const isYouTube = reference.platform === 'youtube';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(reference.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  return (
    <div className="bg-bg-card border border-border rounded-lg p-3">
      <div className="flex items-center gap-3">
        <div className="w-20 h-14 rounded-md bg-bg-secondary border border-border-subtle flex items-center justify-center shrink-0 overflow-hidden">
          {reference.thumbnail_url ? (
            <img src={reference.thumbnail_url} alt={reference.title || 'Reference thumbnail'} className="w-full h-full object-cover" />
          ) : (
            <PlatformIcon size={20} strokeWidth={1.75} className="text-text-muted" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-body text-text-primary font-medium truncate">
            {reference.title || host || 'Untitled'}
          </p>
          <p className="text-caption text-text-muted truncate">{host}</p>
          {reference.note && (
            <p className="text-caption text-text-secondary mt-0.5 truncate">{reference.note}</p>
          )}
        </div>

        <Badge variant={meta.tone}>{meta.label}</Badge>
      </div>

      <div className="flex items-center gap-1 mt-2 pt-2 border-t border-border-subtle">
        <a
          href={reference.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 h-8 px-2 rounded-md text-body-sm font-medium text-info hover:bg-info-subtle transition-colors duration-[120ms]"
        >
          <ExternalLink size={14} strokeWidth={1.75} aria-hidden="true" />
          Open on {meta.label}
        </a>

        {isYouTube && (
          <button
            type="button"
            onClick={onTogglePreview}
            className="inline-flex items-center gap-1.5 h-8 px-2 rounded-md text-body-sm font-medium text-text-secondary hover:bg-bg-hover hover:text-text-primary transition-colors duration-[120ms]"
          >
            <Play size={14} strokeWidth={1.75} aria-hidden="true" />
            {previewing ? 'Hide preview' : 'Preview'}
          </button>
        )}

        <div className="ml-auto flex items-center gap-0.5">
          <IconButton icon={copied ? Check : Copy} label={copied ? 'Copied' : 'Copy link'} size="sm" onClick={handleCopy} />
          <IconButton icon={Pencil} label="Edit" size="sm" onClick={() => onEdit && onEdit(reference)} />
          <IconButton icon={Trash2} label="Remove" size="sm" onClick={() => onDelete && onDelete(reference)} />
        </div>
      </div>

      {isYouTube && previewing && (
        <div className="mt-3 aspect-video rounded-md overflow-hidden bg-bg-secondary border border-border-subtle">
          <iframe
            src={toYouTubeEmbed(reference.url)}
            title={reference.title || 'YouTube preview'}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}
    </div>
  );
}
