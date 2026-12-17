'use client';

import { useState, useRef, useEffect } from 'react';

export default function Tooltip({ label, children, side = 'top', delay = 400 }) {
  const [show, setShow] = useState(false);
  const timer = useRef(null);
  const id = useRef(`tip-${Math.random().toString(36).slice(2)}`);

  const enter = () => {
    timer.current = setTimeout(() => setShow(true), delay);
  };
  const leave = () => {
    clearTimeout(timer.current);
    setShow(false);
  };

  useEffect(() => () => clearTimeout(timer.current), []);

  const pos =
    side === 'bottom'
      ? 'top-full left-1/2 -translate-x-1/2 mt-2'
      : side === 'left'
      ? 'right-full top-1/2 -translate-y-1/2 mr-2'
      : side === 'right'
      ? 'left-full top-1/2 -translate-y-1/2 ml-2'
      : 'bottom-full left-1/2 -translate-x-1/2 mb-2';

  return (
    <span
      className="relative inline-flex"
      onMouseEnter={enter}
      onMouseLeave={leave}
      onFocus={enter}
      onBlur={leave}
      aria-describedby={show ? id.current : undefined}
    >
      {children}
      {show && (
        <span
          id={id.current}
          role="tooltip"
          className={`absolute z-tooltip bg-bg-elevated border border-border-strong shadow-popover rounded-sm px-2.5 py-1.5 text-caption text-text-primary whitespace-nowrap pointer-events-none ${pos}`}
        >
          {label}
        </span>
      )}
    </span>
  );
}