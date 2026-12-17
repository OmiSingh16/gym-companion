'use client';

import Link from 'next/link';
import { Scale, Plus, Utensils, Video } from 'lucide-react';
import Card from '@/components/ui/Card';

const ACTIONS = [
  {
    href: '/progress',
    icon: Scale,
    label: 'Log weight',
  },
  {
    href: '/exercises',
    icon: Plus,
    label: 'Add exercise',
  },
  {
    href: '/diet',
    icon: Utensils,
    label: 'Log meal',
  },
  {
    href: '/exercises',
    icon: Video,
    label: 'Save a Reel',
  },
];

export default function QuickActions() {
  return (
    <Card padding="sm">
      <h3 className="text-h3 text-text-primary mb-3">Quick actions</h3>
      <div className="grid grid-cols-2 gap-3">
        {ACTIONS.map(({ href, icon: Icon, label }) => (
          <Link
            key={label}
            href={href}
            className="bg-bg-secondary border border-border rounded-md h-20 p-3 flex flex-col justify-between hover:bg-bg-hover hover:border-border-strong transition-colors duration-[120ms]"
          >
            <Icon size={20} strokeWidth={1.75} className="text-accent" aria-hidden="true" />
            <span className="text-body-sm text-text-primary font-medium">{label}</span>
          </Link>
        ))}
      </div>
    </Card>
  );
}
