'use client';

import { forwardRef, useId } from 'react';
import { Search, X } from 'lucide-react';

const SURFACE = {
  card: 'bg-bg-secondary',
  page: 'bg-bg-card',
};

const SearchBar = forwardRef(function SearchBar(
  {
    value,
    onChange,
    placeholder = 'Search…',
    showHint = true,
    surface = 'page',
    id: idProp,
    className = '',
    ...rest
  },
  ref
) {
  const autoId = useId();
  const id = idProp || autoId;
  const hasText = value && value.length > 0;

  return (
    <div className={`relative ${className}`}>
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none">
        <Search size={16} strokeWidth={1.75} aria-hidden="true" />
      </span>
      <input
        ref={ref}
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full h-12 md:h-10 rounded-md border border-border-input text-body text-text-primary
          placeholder:text-text-muted pl-9 pr-16 transition-colors duration-[120ms]
          focus:outline-none focus:border-accent focus:shadow-focus-input
          ${SURFACE[surface] || SURFACE.page}
          [&::-webkit-search-cancel-button]:hidden`}
        {...rest}
      />
      {hasText ? (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-md
            inline-flex items-center justify-center text-text-muted
            hover:bg-bg-hover hover:text-text-primary transition-colors duration-[120ms]"
        >
          <X size={14} strokeWidth={1.75} aria-hidden="true" />
        </button>
      ) : showHint ? (
        <kbd className="hidden md:inline-block absolute right-2 top-1/2 -translate-y-1/2
          text-caption text-text-muted bg-bg-elevated rounded-xs px-1.5 py-0.5 font-mono
          pointer-events-none">
          /
        </kbd>
      ) : null}
    </div>
  );
});

export default SearchBar;