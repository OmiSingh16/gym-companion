'use client';

import { Moon, Sun, Monitor } from 'lucide-react';

const THEMES = [
  { id: 'dark', label: 'Dark', icon: Moon, previewBg: '#0B0C0E', previewCard: '#141519', previewText: '#F2F3F5' },
  { id: 'light', label: 'Light', icon: Sun, previewBg: '#F6F7F9', previewCard: '#FFFFFF', previewText: '#0F1115' },
  { id: 'system', label: 'System', icon: Monitor, previewBg: '#0B0C0E', previewCard: '#141519', previewText: '#F2F3F5' },
];

export default function ThemeSelector({ value, onChange }) {
  return (
    <div className="grid grid-cols-3 gap-3">
      {THEMES.map((t) => {
        const Icon = t.icon;
        const active = value === t.id;
        return (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(t.id)}
            className={
              'relative flex flex-col rounded-lg overflow-hidden transition-colors duration-[120ms] ' +
              (active
                ? 'border-2 border-accent'
                : 'border border-border hover:border-border-strong')
            }
          >
            {/* Preview swatch */}
            <div
              className="h-16 flex items-center justify-center relative"
              style={{ backgroundColor: t.previewBg }}
            >
              <div
                className="w-12 h-8 rounded"
                style={{ backgroundColor: t.previewCard }}
              >
                <div
                  className="w-6 h-1 rounded mt-2 ml-2"
                  style={{ backgroundColor: t.previewText, opacity: 0.5 }}
                />
                <div
                  className="w-8 h-1 rounded mt-1 ml-2"
                  style={{ backgroundColor: t.previewText, opacity: 0.3 }}
                />
              </div>
              {t.id === 'system' && (
                <div
                  className="absolute inset-0"
                  style={{
                    background: 'linear-gradient(135deg, rgba(0,0,0,0.6) 50%, rgba(255,255,255,0.15) 50%)',
                  }}
                />
              )}
            </div>
            {/* Label */}
            <div className="flex items-center gap-1.5 px-2 py-2 bg-bg-secondary border-t border-border">
              <Icon size={14} strokeWidth={1.75} className={active ? 'text-accent' : 'text-text-muted'} />
              <span
                className={
                  'text-caption font-medium ' +
                  (active ? 'text-text-primary' : 'text-text-secondary')
                }
              >
                {t.label}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
