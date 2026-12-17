
'use client';

import { useState, useEffect } from 'react';
import { User, Palette, Dumbbell, Database, AlertTriangle, Check, Copy } from 'lucide-react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Switch from '@/components/ui/Switch';
import Segmented from '@/components/ui/Segmented';
import Stepper from '@/components/ui/Stepper';
import Skeleton from '@/components/ui/Skeleton';
import ThemeSelector from '@/components/settings/ThemeSelector';
import ImportExport from '@/components/settings/ImportExport';
import DangerZone from '@/components/settings/DangerZone';
import { useSettings } from '@/hooks/useSettings';
import { useDevice } from '@/providers/DeviceProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { useToast } from '@/providers/ToastProvider';
import { UNITS, WEEK_STARTS } from '@/lib/constants';

export default function SettingsPage() {
  const { deviceId } = useDevice();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();

  const {
    settings, loading, error,
    update, exportData, importData, resetAll, resetDemoFlag,
  } = useSettings();

  const [name, setName] = useState('');
  const [goal, setGoal] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (settings) {
      setName(settings.name || '');
      setGoal(settings.weight_goal_kg != null ? String(settings.weight_goal_kg) : '');
    }
  }, [settings]);

  const handleNameBlur = async () => {
    if ((settings?.name || '') === name) return;
    try {
      await update({ name: name.trim() || null });
      toast({ title: 'Name updated', variant: 'success' });
    } catch (e) {
      toast({ title: 'Could not save name', description: e.message, variant: 'error' });
    }
  };

  const handleGoalBlur = async () => {
    const numeric = goal === '' ? null : Number(goal);
    if ((settings?.weight_goal_kg ?? null) === numeric) return;
    try {
      await update({ weight_goal_kg: numeric });
      toast({ title: 'Goal updated', variant: 'success' });
    } catch (e) {
      toast({ title: 'Could not save goal', description: e.message, variant: 'error' });
    }
  };

  const handleUnits = async (v) => {
    try {
      await update({ units: v });
      toast({ title: 'Units updated', variant: 'success' });
    } catch (e) {
      toast({ title: 'Could not save', description: e.message, variant: 'error' });
    }
  };

  const handleRest = async (v) => {
    try {
      await update({ default_rest_seconds: v });
    } catch (e) {
      toast({ title: 'Could not save', description: e.message, variant: 'error' });
    }
  };

  const handleWeekStart = async (v) => {
    try {
      await update({ week_starts_on: v });
    } catch (e) {
      toast({ title: 'Could not save', description: e.message, variant: 'error' });
    }
  };

  const handleRestSound = async (v) => {
    try {
      await update({ rest_sound: v });
    } catch (e) {
      toast({ title: 'Could not save', description: e.message, variant: 'error' });
    }
  };

  const handleResetAll = async () => {
    try {
      await resetAll();
      toast({ title: 'All data cleared', variant: 'success' });
    } catch (e) {
      toast({ title: 'Reset failed', description: e.message, variant: 'error' });
    }
  };

  const handleResetDemo = async () => {
    try {
      await resetDemoFlag();
      toast({ title: 'Demo re-seed enabled', description: 'Refresh to trigger seed on empty library.', variant: 'info' });
    } catch (e) {
      toast({ title: 'Failed', description: e.message, variant: 'error' });
    }
  };

  const handleCopyDevice = async () => {
    try {
      await navigator.clipboard.writeText(deviceId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  if (loading) {
    return (
      <div>
        <header className="mb-6">
          <h1 className="text-h1 text-text-primary">Settings</h1>
        </header>
        <div className="space-y-4 max-w-2xl">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32 w-full rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <header className="mb-6">
          <h1 className="text-h1 text-text-primary">Settings</h1>
        </header>
        <div className="bg-error-subtle border border-error-border rounded-lg p-5 max-w-2xl">
          <p className="text-body text-error">Could not load settings: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <header className="mb-6">
        <h1 className="text-h1 text-text-primary">Settings</h1>
        <p className="text-body text-text-secondary mt-1">
          Profile, appearance, data, and preferences.
        </p>
      </header>

      <div className="space-y-5">
        {/* Profile */}
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <User size={18} strokeWidth={1.75} className="text-text-muted" />
            <h3 className="text-h3 text-text-primary">Profile</h3>
          </div>

          <div className="space-y-4">
            <Input
              label="Name"
              placeholder="e.g., Arjun"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={handleNameBlur}
              helper="Used in the dashboard greeting"
              surface="card"
            />

            <div>
              <label className="block text-body-sm font-medium text-text-primary mb-1.5">
                Units
              </label>
              <Segmented
                value={settings?.units || 'metric'}
                onChange={handleUnits}
                options={[
                  { value: 'metric', label: 'Metric (kg, cm)' },
                  { value: 'imperial', label: 'Imperial (lb, in)' },
                ]}
              />
            </div>

            <Input
              label="Weight goal"
              type="number"
              step="0.1"
              placeholder="e.g., 80"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              onBlur={handleGoalBlur}
              trailingUnit="kg"
              helper="Used on Progress → Body tab"
              surface="card"
            />
          </div>
        </Card>

        {/* Appearance */}
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <Palette size={18} strokeWidth={1.75} className="text-text-muted" />
            <h3 className="text-h3 text-text-primary">Appearance</h3>
          </div>

          <div>
            <label className="block text-body-sm font-medium text-text-primary mb-2">
              Theme
            </label>
            <ThemeSelector value={theme} onChange={setTheme} />
          </div>
        </Card>

        {/* Workout preferences */}
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <Dumbbell size={18} strokeWidth={1.75} className="text-text-muted" />
            <h3 className="text-h3 text-text-primary">Workout preferences</h3>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-body text-text-primary font-medium">Default rest timer</p>
                <p className="text-caption text-text-muted">Applies to new exercises</p>
              </div>
              <Stepper
                value={settings?.default_rest_seconds || 90}
                onChange={handleRest}
                min={15}
                max={300}
                step={15}
                label="Rest timer"
                unit="s"
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-body text-text-primary font-medium">Rest timer sound</p>
                <p className="text-caption text-text-muted">Tone when rest completes</p>
              </div>
              <Switch
                checked={!!settings?.rest_sound}
                onChange={(e) => handleRestSound(e.target.checked)}
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-body text-text-primary font-medium">Week starts on</p>
              </div>
              <Segmented
                value={settings?.week_starts_on || 'mon'}
                onChange={handleWeekStart}
                options={[
                  { value: 'mon', label: 'Mon' },
                  { value: 'sun', label: 'Sun' },
                ]}
              />
            </div>
          </div>
        </Card>

        {/* Data management */}
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <Database size={18} strokeWidth={1.75} className="text-text-muted" />
            <h3 className="text-h3 text-text-primary">Data management</h3>
          </div>

          <div className="space-y-4">
            <ImportExport onExport={exportData} onImport={importData} />

            <div className="pt-4 border-t border-border-subtle">
              <p className="text-caption text-text-muted mb-2">Connection</p>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true" />
                <p className="text-body-sm text-text-primary">Connected to Supabase</p>
              </div>
            </div>

            <div className="pt-2">
              <p className="text-caption text-text-muted mb-2">Device ID</p>
              <div className="flex items-center gap-2">
                <code className="text-body-sm font-mono text-text-primary bg-bg-secondary rounded-sm px-2 py-1 flex-1 truncate">
                  {deviceId}
                </code>
                <Button
                  variant="ghost"
                  size="sm"
                  icon={copied ? Check : Copy}
                  onClick={handleCopyDevice}
                >
                  {copied ? 'Copied' : 'Copy'}
                </Button>
              </div>
              <p className="text-caption text-text-muted mt-2">
                All your data is scoped to this device ID. Keep it private — anyone with the app URL can access it.
              </p>
            </div>
          </div>
        </Card>

        {/* Danger zone */}
        <DangerZone onResetAll={handleResetAll} onResetDemo={handleResetDemo} />
      </div>
    </div>
  );
}
