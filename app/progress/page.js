
'use client';

import { useState } from 'react';
import { useProgress } from '@/hooks/useProgress';
import { useExercises } from '@/hooks/useExercises';
import Tabs from '@/components/ui/Tabs';
import Segmented from '@/components/ui/Segmented';
import Skeleton from '@/components/ui/Skeleton';
import OverviewTab from '@/components/progress/OverviewTab';
import BodyTab from '@/components/progress/BodyTab';
import StrengthTab from '@/components/progress/StrengthTab';

const RANGES = [
  { value: '30d', label: '30d' },
  { value: '90d', label: '90d' },
  { value: '6m', label: '6m' },
  { value: '1y', label: '1y' },
  { value: 'all', label: 'All' },
];

export default function ProgressPage() {
  const [tab, setTab] = useState('overview');
  const [range, setRange] = useState('90d');

  const {
    sessions, weights, currentWeight, goalWeight,
    loading, error,
    addWeight, updateWeight, deleteWeight, restoreWeight,
    addMeasurement, setGoalWeight,
    exercisePerformance, overviewStats,
  } = useProgress();

  const { exercises } = useExercises();

  if (error) {
    return (
      <div>
        <header className="mb-6">
          <h1 className="text-h1 text-text-primary">Progress</h1>
        </header>
        <div className="bg-error-subtle border border-error-border rounded-lg p-5">
          <p className="text-body text-error">Could not load progress: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-4">
        <div>
          <h1 className="text-h1 text-text-primary">Progress</h1>
          <p className="text-body text-text-secondary mt-1">
            Workouts, body weight, strength.
          </p>
        </div>
        <Segmented value={range} onChange={setRange} options={RANGES} />
      </header>

      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { value: 'overview', label: 'Overview' },
          { value: 'body', label: 'Body' },
          { value: 'strength', label: 'Strength' },
        ]}
        className="mb-6"
      />

      {loading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-28 w-full rounded-lg" />
            ))}
          </div>
          <Skeleton className="h-64 w-full rounded-lg" />
        </div>
      ) : (
        <>
          {tab === 'overview' && (
            <OverviewTab sessions={sessions} overviewStats={overviewStats} />
          )}
          {tab === 'body' && (
            <BodyTab
              weights={weights}
              currentWeight={currentWeight}
              goalWeight={goalWeight}
              addWeight={addWeight}
              updateWeight={updateWeight}
              deleteWeight={deleteWeight}
              restoreWeight={restoreWeight}
              addMeasurement={addMeasurement}
              setGoalWeight={setGoalWeight}
            />
          )}
          {tab === 'strength' && (
            <StrengthTab
              exercisePerformance={exercisePerformance}
              exercises={exercises}
            />
          )}
        </>
      )}
    </div>
  );
}
