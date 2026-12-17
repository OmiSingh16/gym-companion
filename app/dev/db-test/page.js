'use client';

import { useExercises } from '@/hooks/useExercises';
import { useDevice } from '@/providers/DeviceProvider';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { Loader2, Plus, Trash2 } from 'lucide-react';

export default function DbTestPage() {
  const { deviceId, ready } = useDevice();
  const { exercises, loading, error, reload, create, remove } = useExercises();

  if (!ready) {
    return <p className="text-body text-text-secondary">Waiting for device ID...</p>;
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-h1 text-text-primary">DB Test</h1>
        <p className="text-body text-text-secondary mt-1">
          Device: <span className="font-mono text-body-sm">{deviceId?.slice(0, 8)}...</span>
        </p>
      </header>

      <Card>
        <div className="flex items-center gap-3 mb-4">
          <h2 className="text-h2 text-text-primary">Exercises ({exercises.length})</h2>
          {loading && <Loader2 size={16} className="animate-spin text-text-muted" />}
        </div>

        {error && (
          <div className="bg-error-subtle border border-error-border rounded-md p-3 mb-4">
            <p className="text-body-sm text-error">{error}</p>
          </div>
        )}

        <div className="flex gap-2 mb-4">
          <Button onClick={reload} size="sm" variant="secondary">Reload</Button>
          <Button
            size="sm"
            icon={Plus}
            onClick={() =>
              create({
                name: 'Test Exercise ' + Date.now(),
                muscle_group: 'chest',
                equipment: 'Bodyweight',
                difficulty: 'Beginner',
              })
            }
          >
            Add test
          </Button>
        </div>

        {exercises.length === 0 && !loading ? (
          <p className="text-body text-text-muted">No exercises. Click "Add test" or reload.</p>
        ) : (
          <ul className="divide-y divide-border-subtle">
            {exercises.map((ex) => (
              <li key={ex.id} className="py-3 flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-body text-text-primary font-medium truncate">{ex.name}</p>
                  <p className="text-caption text-text-muted">
                    {ex.muscle_group} · {ex.equipment || '—'} · {ex.difficulty || '—'}
                  </p>
                </div>
                <Badge variant="neutral">{ex.muscle_group}</Badge>
                <Button
                  size="sm"
                  variant="ghost"
                  icon={Trash2}
                  onClick={() => remove(ex.id)}
                >
                  Delete
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}