'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Dumbbell,
  CalendarDays,
  Utensils,
  TrendingUp,
} from 'lucide-react';

const TABS = [
  { href: '/', label: 'Home', icon: LayoutDashboard },
  { href: '/exercises', label: 'Exercises', icon: Dumbbell },
  { href: '/workouts', label: 'Workouts', icon: CalendarDays },
  { href: '/diet', label: 'Diet', icon: Utensils },
  { href: '/progress', label: 'Progress', icon: TrendingUp },
];

export default function BottomNav() {
  const pathname = usePathname();

  const isActive = (href) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(href + '/');
  };

  return (
    <nav
      aria-label="Primary"
      className="md:hidden fixed bottom-0 left-0 right-0 z-nav bg-bg-secondary border-t border-border"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <ul className="flex items-stretch h-bottom-nav">
        {TABS.map(({ href, label, icon: Icon }) => {
          const active = isActive(href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className="relative flex flex-col items-center justify-center gap-1 h-full min-w-[48px]"
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 left-1/2 -translate-x-1/2 w-5 h-0.5 rounded-full bg-accent"
                  />
                )}
                <Icon
                  size={22}
                  strokeWidth={1.75}
                  className={active ? 'text-accent' : 'text-text-muted'}
                />
                <span
                  className={`text-[11px] font-medium leading-none ${
                    active ? 'text-accent' : 'text-text-muted'
                  }`}
                >
                  {label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}