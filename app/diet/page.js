'use client';

import { useState } from 'react';
import { Plus, Utensils, Copy, ClipboardList } from 'lucide-react';
import { toISODate } from '@/lib/utils';
import { MEAL_NAMES } from '@/lib/constants';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import EmptyState from '@/components/ui/EmptyState';
import Skeleton from '@/components/ui/Skeleton';
import DateNavigator from '@/components/diet/DateNavigator';
import NutritionSummary from '@/components/diet/NutritionSummary';
import MacroDonut from '@/components/diet/MacroDonut';
import MealSection from '@/components/diet/MealSection';
import FoodFormModal from '@/components/diet/FoodFormModal';
import TargetsModal from '@/components/diet/TargetsModal';
import TemplateModal from '@/components/diet/TemplateModal';
import { useDiet } from '@/hooks/useDiet';
import { useToast } from '@/providers/ToastProvider';

function addDaysISO(iso, days) {
  const d = new Date(iso + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

export default function DietPage() {
  const todayISO = toISODate();
  const [dateISO, setDateISO] = useState(todayISO);

  const {
    entries, templates, targets, totals, plannedTotals, loading, error,
    addEntry, updateEntry, removeEntry, restoreEntry, toggleEaten, saveTargets,
    copyFromDate, saveDayAsTemplate, deleteTemplate, applyTemplate,
  } = useDiet(dateISO);

  const { toast } = useToast();

  const [foodModal, setFoodModal] = useState({ open: false, mealName: null, entry: null, mode: 'create' });
  const [targetsOpen, setTargetsOpen] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);

  const entriesByMeal = {};
  for (const m of MEAL_NAMES) entriesByMeal[m] = [];
  for (const e of entries) {
    if (!entriesByMeal[e.meal_name]) entriesByMeal[e.meal_name] = [];
    entriesByMeal[e.meal_name].push(e);
  }

  const handleOpenAddFood = (mealName) => {
    setFoodModal({ open: true, mealName: mealName || 'Breakfast', entry: null, mode: 'create' });
  };

  const handleOpenEdit = (entry) => {
    setFoodModal({ open: true, mealName: entry.meal_name, entry, mode: 'edit' });
  };

  const handleSaveFood = async (payload) => {
    if (foodModal.mode === 'edit' && foodModal.entry) {
      await updateEntry(foodModal.entry.id, payload);
      toast({ title: 'Food updated', variant: 'success' });
    } else {
      await addEntry(payload);
      toast({ title: 'Food added', variant: 'success' });
    }
  };

  const handleDeleteFood = async (entry) => {
    try {
      const snapshot = await removeEntry(entry.id);
      toast({
        title: 'Food removed',
        description: entry.food_name,
        variant: 'info',
        duration: 6000,
        action: {
          label: 'Undo',
          onClick: async () => {
            try {
              await restoreEntry(snapshot);
              toast({ title: 'Restored', variant: 'success' });
            } catch (e) {
              toast({ title: 'Could not restore', description: e.message, variant: 'error' });
            }
          },
        },
      });
    } catch (e) {
      toast({ title: 'Could not delete', description: e.message, variant: 'error' });
    }
  };

  const handleDuplicateFood = async (entry) => {
    try {
      await addEntry({
        meal_name: entry.meal_name,
        food_name: entry.food_name,
        amount: entry.amount,
        unit: entry.unit,
        calories: entry.calories,
        protein_g: entry.protein_g,
        carbs_g: entry.carbs_g,
        fat_g: entry.fat_g,
        eaten: entry.eaten,
      });
      toast({ title: 'Food duplicated', variant: 'success' });
    } catch (e) {
      toast({ title: 'Could not duplicate', description: e.message, variant: 'error' });
    }
  };

  const handleCopyYesterday = async () => {
    const yest = addDaysISO(dateISO, -1);
    try {
      const count = await copyFromDate(yest);
      if (count > 0) toast({ title: 'Copied ' + count + ' items from yesterday', variant: 'success' });
      else toast({ title: 'Nothing to copy from yesterday', variant: 'info' });
    } catch (e) {
      toast({ title: 'Could not copy', description: e.message, variant: 'error' });
    }
  };

  const handleSaveTemplate = async (name) => {
    try {
      await saveDayAsTemplate(name);
      toast({ title: 'Template saved', description: name, variant: 'success' });
    } catch (e) {
      toast({ title: 'Could not save template', description: e.message, variant: 'error' });
      throw e;
    }
  };

  const handleApplyTemplate = async (templateId) => {
    try {
      const count = await applyTemplate(templateId);
      toast({ title: 'Applied ' + count + ' items', variant: 'success' });
      return count;
    } catch (e) {
      toast({ title: 'Could not apply template', description: e.message, variant: 'error' });
      throw e;
    }
  };

  const handleDeleteTemplate = async (id) => {
    try {
      await deleteTemplate(id);
      toast({ title: 'Template deleted', variant: 'success' });
    } catch (e) {
      toast({ title: 'Could not delete template', description: e.message, variant: 'error' });
    }
  };

  if (loading) {
    return (
      <div>
        <header className="mb-4">
          <h1 className="text-h1 text-text-primary">Diet</h1>
        </header>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-5">
          <div className="lg:col-span-8 space-y-3">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-32 w-full rounded-lg" />
            ))}
          </div>
          <div className="lg:col-span-4 space-y-4">
            <Skeleton className="h-64 w-full rounded-lg" />
            <Skeleton className="h-64 w-full rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <header className="mb-6">
          <h1 className="text-h1 text-text-primary">Diet</h1>
        </header>
        <div className="bg-error-subtle border border-error-border rounded-lg p-5">
          <p className="text-body text-error">Could not load diet: {error}</p>
        </div>
      </div>
    );
  }

  const hasAnyEntries = entries.length > 0;

  return (
    <div>
      <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-5">
        <div>
          <h1 className="text-h1 text-text-primary">Diet</h1>
          <p className="text-body text-text-secondary mt-1">
            Log meals, track macros.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <DateNavigator dateISO={dateISO} onChange={setDateISO} />
          <Button variant="secondary" icon={ClipboardList} onClick={() => setTemplatesOpen(true)}>
            Templates
          </Button>
          <Button icon={Plus} onClick={() => handleOpenAddFood('Breakfast')}>
            Add meal
          </Button>
        </div>
      </header>

      {!hasAnyEntries ? (
        <Card>
          <EmptyState
            icon={Utensils}
            title="No meals planned for today"
            description="Start logging your food to see daily totals and macro breakdown."
            primaryAction={
              <Button icon={Plus} onClick={() => handleOpenAddFood('Breakfast')}>
                Add food
              </Button>
            }
            secondaryAction={
              <Button variant="ghost" icon={Copy} onClick={handleCopyYesterday}>
                Copy from yesterday
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-5">
          <div className="lg:col-span-8 space-y-3">
            {MEAL_NAMES.map((mealName) => (
              <MealSection
                key={mealName}
                mealName={mealName}
                entries={entriesByMeal[mealName] || []}
                onAddFood={handleOpenAddFood}
                onEdit={handleOpenEdit}
                onDelete={handleDeleteFood}
                onDuplicate={handleDuplicateFood}
                onToggleEaten={toggleEaten}
              />
            ))}
          </div>

          <div className="lg:col-span-4 space-y-4">
            <div className="lg:sticky lg:top-[88px] space-y-4">
              <NutritionSummary
                totals={totals}
                targets={targets}
                onEditTargets={() => setTargetsOpen(true)}
              />
              <MacroDonut totals={totals} />
            </div>
          </div>
        </div>
      )}

      <FoodFormModal
        open={foodModal.open}
        onClose={() => setFoodModal({ open: false, mealName: null, entry: null, mode: 'create' })}
        onSave={handleSaveFood}
        entry={foodModal.entry}
        mealName={foodModal.mealName}
        dateISO={dateISO}
        mode={foodModal.mode}
      />

      <TargetsModal
        open={targetsOpen}
        onClose={() => setTargetsOpen(false)}
        onSave={saveTargets}
        targets={targets}
      />

      <TemplateModal
        open={templatesOpen}
        onClose={() => setTemplatesOpen(false)}
        templates={templates}
        onApply={handleApplyTemplate}
        onDelete={handleDeleteTemplate}
        onSaveCurrent={handleSaveTemplate}
        hasCurrentEntries={hasAnyEntries}
      />
    </div>
  );
}
