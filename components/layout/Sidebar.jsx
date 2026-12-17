'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Dumbbell,
  CalendarDays,
  Utensils,
  TrendingUp,
  Settings,
  Sun,
  Moon,
  Monitor,
} from 'lucide-react';
import { useTheme } from '@/providers/ThemeProvider';

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/exercises', label: 'Exercises', icon: Dumbbell },
  { href: '/workouts', label: 'Workouts', icon: CalendarDays },
  { href: '/diet', label: 'Diet', icon: Utensils },
  { href: '/progress', label: 'Progress', icon: TrendingUp },
];

const BOTTOM_ITEMS = [{ href: '/settings', label: 'Settings', icon: Settings }];

function isActiveRoute(pathname, href) {
  if (!pathname) return false;
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(href + '/');
}

function NavItem({ href, label, icon: Icon, pathname }) {
  const active = isActiveRoute(pathname, href);
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={`group relative flex items-center h-10 rounded-md px-3 gap-3 text-body font-medium transition-colors duration-[120ms] ${
        active
          ? 'bg-bg-active text-text-primary'
          : 'text-text-secondary hover:bg-bg-hover hover:text-text-primary'
      }`}
    >
      {active && (
        <span
          aria-hidden="true"
          className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-full bg-accent"
        />
      )}
      <Icon
        size={20}
        strokeWidth={1.75}
        className={active ? 'text-accent' : 'text-current'}
      />
      <span>{label}</span>
    </Link>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();

  const cycleTheme = () => {
    const order = ['dark', 'light', 'system'];
    const idx = order.indexOf(theme);
    setTheme(order[(idx + 1) % order.length]);
  };

  const ThemeIcon = theme === 'light' ? Sun : theme === 'system' ? Monitor : Moon;

  return (
    <aside
      aria-label="Primary navigation"
      className="hidden md:flex md:flex-col fixed left-0 top-0 bottom-0 z-nav bg-bg-secondary border-r border-border w-sidebar-collapsed xl:w-sidebar transition-[width] duration-base"
    >
      {/* Wordmark — expanded */}
      <div className="hidden xl:flex items-center gap-2.5 px-4 h-topbar border-b border-border">
        <div className="w-6 h-6 rounded-sm bg-accent flex items-center justify-center shrink-0">
          <Dumbbell size={14} strokeWidth={2} className="text-text-on-accent" />
        </div>
        <span className="text-body font-semibold text-text-primary tracking-[-0.01em]">
          Gym Companion
        </span>
      </div>
      {/* Logo mark — collapsed */}
      <div className="xl:hidden flex items-center justify-center h-topbar border-b border-border">
        <div className="w-6 h-6 rounded-sm bg-accent flex items-center justify-center">
          <Dumbbell size={14} strokeWidth={2} className="text-text-on-accent" />
        </div>
      </div>

      {/* Primary nav */}
      <nav key={pathname} className="flex-1 px-3 xl:px-4 py-4 flex flex-col gap-1">
        {NAV_ITEMS.map((item) => (
          <NavItem key={item.href} {...item} pathname={pathname} />
        ))}
      </nav>

      {/* Bottom pinned */}
      <div className="px-3 xl:px-4 py-4 border-t border-border flex flex-col gap-1">
        {BOTTOM_ITEMS.map((item) => (
          <NavItem key={item.href} {...item} pathname={pathname} />
        ))}
        <button
          type="button"
          onClick={cycleTheme}
          aria-label={`Theme: ${theme}. Click to change.`}
          className="flex items-center h-10 rounded-md px-3 gap-3 text-body font-medium text-text-secondary hover:bg-bg-hover hover:text-text-primary transition-colors duration-[120ms]"
        >
          <ThemeIcon size={20} strokeWidth={1.75} />
          <span className="capitalize">{theme}</span>
        </button>
      </div>
    </aside>
  );
}