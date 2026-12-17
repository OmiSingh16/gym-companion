
'use client';

import { useMemo } from 'react';
import { useDashboard } from '@/hooks/useDashboard';
import { useExercises } from '@/hooks/useExercises';
import GreetingSection from '@/components/dashboard/GreetingSection';
import TodayWorkoutCard from '@/components/dashboard/TodayWorkoutCard';
import TodayDietCard from '@/components/dashboard/TodayDietCard';
import WeeklyActivityCard from '@/components/dashboard/WeeklyActivityCard';
import QuickActions from '@/components/dashboard/QuickActions';
import RecentActivityCard from '@/components/dashboard/RecentActivityCard';
import Skeleton from '@/components/ui/Skeleton';

export default function DashboardPage() {
  const {
    loading,
    error,
    userName,
    greeting,
    todayLabel,
    todayWorkout,
    todayWorkoutExercises,
    todaySession,
    todayDiet,
    weekly,
    recent,
    streak,
  } = useDashboard();

  const { exercises: exerciseLibrary } = useExercises();

  const exerciseMap = useMemo(() => {
    const map = {};
    for (const ex of exerciseLibrary || []) map[ex.id] = ex;
    return map;
  }, [exerciseLibrary]);

  const resolvedTodayExercises = useMemo(() => {
    return (todayWorkoutExercises || []).map((we) => ({
      ...we,
      exercise_name: exerciseMap[we.exercise_id]?.name || 'Exercise',
    }));
  }, [todayWorkoutExercises, exerciseMap]);

  if (error) {
    return (
      <div className="space-y-6">
        <div className="bg-error-subtle border border-error-border rounded-lg p-5">
          <p className="text-body text-error">Could not load dashboard: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 md:space-y-8">
      <GreetingSection
        name={userName}
        greeting={greeting}
        todayLabel={todayLabel}
        streak={streak}
        hasTodayWorkout={!!todayWorkout && !todaySession}
      />

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-5">
          <div className="lg:col-span-8">
            <Skeleton className="h-64 w-full rounded-lg" />
          </div>
          <div className="lg:col-span-4">
            <Skeleton className="h-64 w-full rounded-lg" />
          </div>
          <div className="lg:col-span-8">
            <Skeleton className="h-64 w-full rounded-lg" />
          </div>
          <div className="lg:col-span-4">
            <Skeleton className="h-64 w-full rounded-lg" />
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-5">
            <div className="lg:col-span-8">
              <TodayWorkoutCard
                workout={todayWorkout}
                exercises={resolvedTodayExercises}
                session={todaySession}
              />
            </div>
            <div className="lg:col-span-4">
              <TodayDietCard diet={todayDiet} />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-5">
            <div className="lg:col-span-8">
              <WeeklyActivityCard weekly={weekly} />
            </div>
            <div className="lg:col-span-4">
              <QuickActions />
            </div>
          </div>

          <RecentActivityCard recent={recent} />
        </>
      )}
    </div>
  );
}
