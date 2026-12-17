'use client';

import { useState } from 'react';
import { X } from 'lucide-react';

export default function TagInput({
  label,
  value = [],
  onChange,
  maxTags = 5,
  placeholder = 'Type and press Enter...',
  helper,
}) {
  const [input, setInput] = useState('');

  const addTag = (raw) => {
    const tag = raw.trim();
    if (!tag) return;
    if (value.length >= maxTags) return;
    if (value.some((v) => v.toLowerCase() === tag.toLowerCase())) {
      setInput('');
      return;
    }
    onChange([...value, tag]);
    setInput('');
  };

  const removeTag = (idx) => {
    onChange(value.filter((_, i) => i !== idx));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(input);
    } else if (e.key === 'Backspace' && !input && value.length > 0) {
      removeTag(value.length - 1);
    }
  };

  return (
    <div className="w-full">
      {label && (
        <label className="block text-body-sm font-medium text-text-primary mb-1.5">
          {label}
          <span className="text-caption text-text-muted ml-1">
            ({value.length}/{maxTags})
          </span>
        </label>
      )}
      <div className="min-h-[40px] rounded-md border border-border-input bg-bg-card px-2 py-1.5 flex flex-wrap gap-1.5 focus-within:border-accent focus-within:shadow-focus-input transition-colors duration-[120ms]">
        {value.map((tag, i) => (
          <span
            key={i}
            className="inline-flex items-center gap-1 h-7 px-2 rounded-sm bg-bg-elevated border border-border text-body-sm text-text-primary"
          >
            {tag}
            <button
              type="button"
              onClick={() => removeTag(i)}
              aria-label={`Remove ${tag}`}
              className="w-4 h-4 inline-flex items-center justify-center text-text-muted hover:text-text-primary rounded-xs"
            >
              <X size={10} strokeWidth={2} />
            </button>
          </span>
        ))}
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => input && addTag(input)}
          disabled={value.length >= maxTags}
          placeholder={value.length >= maxTags ? 'Max reached' : placeholder}
          className="flex-1 min-w-[120px] bg-transparent outline-none text-body text-text-primary placeholder:text-text-muted py-1"
        />
      </div>
      {helper && <p className="mt-1.5 text-caption text-text-muted">{helper}</p>}
    </div>
  );
}