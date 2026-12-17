'use client';

import { useState } from 'react';
import {
  Plus, Trash2, Star, Heart, Search, Dumbbell, Link2, Scale, Utensils,
  Check, AlertTriangle, Sun, Moon,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import IconButton from '@/components/ui/IconButton';
import Card, { StatCard } from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import Select from '@/components/ui/Select';
import Checkbox from '@/components/ui/Checkbox';
import Switch from '@/components/ui/Switch';
import Segmented from '@/components/ui/Segmented';
import Stepper from '@/components/ui/Stepper';
import SearchBar from '@/components/ui/SearchBar';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import Tabs from '@/components/ui/Tabs';
import EmptyState from '@/components/ui/EmptyState';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import Tooltip from '@/components/ui/Tooltip';
import Skeleton from '@/components/ui/Skeleton';
import ProgressBar from '@/components/ui/ProgressBar';
import { useToast } from '@/providers/ToastProvider';
import { MUSCLE_GROUPS } from '@/lib/constants';

export default function DevShowcasePage() {
  const { toast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [tab, setTab] = useState('one');
  const [seg, setSeg] = useState('week');
  const [checked, setChecked] = useState(true);
  const [switched, setSwitched] = useState(false);
  const [stepperVal, setStepperVal] = useState(8);
  const [search, setSearch] = useState('');
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState('');
  const [group, setGroup] = useState('chest');
  const [notes, setNotes] = useState('');
  const [fav, setFav] = useState(false);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-h1 text-text-primary">Component Showcase</h1>
        <p className="text-body text-text-secondary mt-1">
          Dev-only page for visual QA of all primitives. Not linked in nav.
        </p>
      </header>

      {/* Buttons */}
      <section>
        <h2 className="text-h2 text-text-primary mb-4">Buttons</h2>
        <Card>
          <div className="flex flex-wrap gap-3 mb-4">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">Delete</Button>
            <Button variant="destructive-solid">Delete forever</Button>
            <Button variant="link">Learn more</Button>
          </div>
          <div className="flex flex-wrap gap-3 mb-4">
            <Button size="sm">Small</Button>
            <Button size="md">Medium</Button>
            <Button size="lg">Large</Button>
            <Button loading>Loading</Button>
            <Button disabled>Disabled</Button>
          </div>
          <div className="flex flex-wrap gap-3 items-center">
            <Button icon={Plus}>With icon</Button>
            <Button variant="secondary" iconRight={Check}>Done</Button>
            <IconButton icon={Star} label="Favorite" />
            <IconButton icon={Heart} label="Like" pressed={fav} onClick={() => setFav(!fav)} />
            <IconButton icon={Trash2} label="Delete" size="sm" />
            <Tooltip label="This is a tooltip">
              <IconButton icon={Search} label="Search" />
            </Tooltip>
          </div>
        </Card>
      </section>

      {/* Badges */}
      <section>
        <h2 className="text-h2 text-text-primary mb-4">Badges</h2>
        <Card>
          <div className="flex flex-wrap gap-2 mb-4">
            <Badge>Neutral</Badge>
            <Badge variant="accent">Accent</Badge>
            <Badge variant="success">Success</Badge>
            <Badge variant="warning">Warning</Badge>
            <Badge variant="error">Error</Badge>
            <Badge variant="info">Info</Badge>
          </div>
          <div className="flex flex-wrap gap-2">
            {MUSCLE_GROUPS.slice(0, 5).map((g) => (
              <Badge key={g.id} dotColor={`var(${g.token})`}>
                {g.label}
              </Badge>
            ))}
            <Badge pill={false}>Tag</Badge>
            <Badge variant="accent" icon={Star}>With icon</Badge>
          </div>
        </Card>
      </section>

      {/* Form inputs */}
      <section>
        <h2 className="text-h2 text-text-primary mb-4">Form inputs</h2>
        <Card>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Exercise name"
              required
              placeholder="e.g., Bench Press"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (nameError) setNameError('');
              }}
              error={nameError}
            />
            <Input
              label="Weight"
              type="number"
              trailingUnit="kg"
              placeholder="0"
            />
            <Input
              label="Search with icon"
              leadingIcon={Search}
              placeholder="Search..."
            />
            <Select
              label="Muscle group"
              required
              value={group}
              onChange={(e) => setGroup(e.target.value)}
              options={MUSCLE_GROUPS.map((g) => ({ value: g.id, label: g.label }))}
            />
          </div>
          <div className="mt-4">
            <Textarea
              label="How to perform"
              helper="One step per line. We'll number them."
              placeholder="1. Lie on bench..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
            />
          </div>
          <div className="mt-4 flex flex-wrap gap-4 items-center">
            <Checkbox label="Remember me" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
            <Switch label="Enable sound" checked={switched} onChange={(e) => setSwitched(e.target.checked)} />
          </div>
        </Card>
      </section>

      {/* Toggles */}
      <section>
        <h2 className="text-h2 text-text-primary mb-4">Tabs, Segmented, Stepper, Search</h2>
        <Card>
          <div className="mb-6">
            <Tabs
              value={tab}
              onChange={setTab}
              tabs={[
                { value: 'one', label: 'Overview' },
                { value: 'two', label: 'Body' },
                { value: 'three', label: 'Strength' },
              ]}
            />
            <p className="text-body text-text-secondary mt-3">Active tab: {tab}</p>
          </div>
          <div className="mb-6 flex flex-wrap gap-4 items-center">
            <Segmented
              value={seg}
              onChange={setSeg}
              options={[
                { value: 'week', label: 'Week' },
                { value: 'month', label: 'Month' },
                { value: 'year', label: 'Year' },
              ]}
            />
            <span className="text-body text-text-secondary">Selected: {seg}</span>
          </div>
          <div className="mb-6 flex flex-wrap gap-4 items-center">
            <Stepper label="Sets" value={stepperVal} onChange={setStepperVal} min={1} max={20} />
            <span className="text-body text-text-secondary">Stepper: {stepperVal}</span>
          </div>
          <SearchBar value={search} onChange={setSearch} placeholder="Search exercises..." />
        </Card>
      </section>

      {/* Stat cards */}
      <section>
        <h2 className="text-h2 text-text-primary mb-4">Stat Cards</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Workouts" value="12" />
          <StatCard label="Volume" value="12.4" unit="t" delta="+1.2 this week" deltaTone="success" />
          <StatCard label="Streak" value="5" unit="days" />
          <StatCard label="Calories" value="1,420" unit="kcal" delta="-780 to goal" />
        </div>
      </section>

      {/* Progress bars */}
      <section>
        <h2 className="text-h2 text-text-primary mb-4">Progress Bars</h2>
        <Card className="space-y-4">
          <ProgressBar value={140} max={150} label="Protein" valueLabel="140 / 150 g" />
          <ProgressBar value={90} max={150} label="Carbs" valueLabel="90 / 150 g" color="var(--macro-carbs)" />
          <ProgressBar value={170} max={150} label="Fat (over)" valueLabel="170 / 150 g" color="var(--macro-fat)" />
          <ProgressBar value={60} max={100} label="Completion" valueLabel="60%" height={8} />
        </Card>
      </section>

      {/* Empty state */}
      <section>
        <h2 className="text-h2 text-text-primary mb-4">Empty States</h2>
        <Card>
          <EmptyState
            icon={Dumbbell}
            title="Build your exercise library"
            description="Add the exercises you do, with technique notes and Reels so you never forget the form."
            primaryAction={<Button icon={Plus}>Add exercise</Button>}
            secondaryAction={<Button variant="ghost">Import from template</Button>}
          />
        </Card>
      </section>

      {/* Skeleton */}
      <section>
        <h2 className="text-h2 text-text-primary mb-4">Skeleton Loaders</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <Skeleton className="h-3 w-16 mb-2" />
            <Skeleton className="h-8 w-24" />
          </Card>
          <Card>
            <Skeleton className="h-3 w-16 mb-2" />
            <Skeleton className="h-8 w-24" />
          </Card>
          <Card>
            <Skeleton className="h-3 w-16 mb-2" />
            <Skeleton className="h-8 w-24" />
          </Card>
          <Card>
            <Skeleton className="h-3 w-16 mb-2" />
            <Skeleton className="h-8 w-24" />
          </Card>
        </div>
      </section>

      {/* Overlays */}
      <section>
        <h2 className="text-h2 text-text-primary mb-4">Modals & Dialogs</h2>
        <Card>
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => setModalOpen(true)}>Open modal</Button>
            <Button variant="destructive" onClick={() => setConfirmOpen(true)}>
              Open confirm dialog
            </Button>
            <Button
              variant="secondary"
              onClick={() => toast({ title: 'Saved', variant: 'success' })}
            >
              Success toast
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                toast({
                  title: 'Meal deleted',
                  description: 'Chicken breast 150g',
                  variant: 'info',
                  action: { label: 'Undo', onClick: () => console.log('undo') },
                })
              }
            >
              Toast with Undo
            </Button>
            <Button
              variant="secondary"
              onClick={() => toast({ title: 'Something went wrong', variant: 'error' })}
            >
              Error toast
            </Button>
          </div>
        </Card>

        <Modal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          title="Add exercise"
          size="md"
          footer={
            <>
              <Button variant="ghost" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={() => setModalOpen(false)}>Save exercise</Button>
            </>
          }
        >
          <div className="space-y-4">
            <Input label="Name" required placeholder="Bench Press" />
            <Select
              label="Muscle group"
              required
              options={MUSCLE_GROUPS.map((g) => ({ value: g.id, label: g.label }))}
            />
            <Textarea label="How to perform" rows={4} />
          </div>
        </Modal>

        <ConfirmDialog
          open={confirmOpen}
          onClose={() => setConfirmOpen(false)}
          onConfirm={() => toast({ title: 'Deleted', variant: 'success' })}
          title="Delete this exercise?"
          description="This also removes it from 2 workout plans. This can't be undone."
          confirmLabel="Delete exercise"
        />
      </section>

      {/* Theme tokens preview */}
      <section>
        <h2 className="text-h2 text-text-primary mb-4">Token Preview</h2>
        <Card>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: 'Primary text', cls: 'text-text-primary' },
              { label: 'Secondary text', cls: 'text-text-secondary' },
              { label: 'Muted text', cls: 'text-text-muted' },
              { label: 'Accent', cls: 'text-accent' },
              { label: 'Success', cls: 'text-success' },
              { label: 'Warning', cls: 'text-warning' },
              { label: 'Error', cls: 'text-error' },
              { label: 'Info', cls: 'text-info' },
            ].map((t) => (
              <div key={t.label} className="bg-bg-secondary rounded-md p-3">
                <p className={`text-body font-medium ${t.cls}`}>{t.label}</p>
                <p className="text-caption text-text-muted mt-1">{t.cls}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {['chest', 'back', 'shoulders', 'biceps', 'triceps', 'legs', 'core', 'cardio'].map((g) => (
              <span key={g} className="inline-flex items-center gap-1.5 text-caption text-text-secondary">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: `var(--mg-${g})` }}
                />
                {g}
              </span>
            ))}
          </div>
        </Card>
      </section>
    </div>
  );
}