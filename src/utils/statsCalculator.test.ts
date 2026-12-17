import { describe, expect, it } from 'vitest';
import type { WorkoutSession } from '../types/workout';
import { buildMonthHeatmap, calculatePeriodStats, calculateStreaks } from './statsCalculator';

function makeSession(overrides: Partial<WorkoutSession>): WorkoutSession {
  return {
    id: overrides.id ?? 's1',
    name: overrides.name ?? 'Buổi tập',
    dateKey: overrides.dateKey ?? '2026-12-17',
    status: overrides.status ?? 'completed',
    restBetweenExercises: 30,
    estimatedDuration: 600,
    actualDuration: overrides.actualDuration ?? 600,
    totalExercises: 2,
    totalSets: 6,
    completedSets: overrides.completedSets ?? 6,
    totalReps: 90,
    completedReps: overrides.completedReps ?? 90,
    items: overrides.items ?? [
      {
        uid: 'u1',
        exerciseId: 'e1',
        name: 'Chống đẩy',
        workDuration: 40,
        restBetweenSets: 20,
        sets: 3,
        reps: 15,
        category: 'Ngực',
      },
    ],
    createdAt: Date.now(),
    ...overrides,
  };
}

describe('statsCalculator', () => {
  const today = new Date(2026, 11, 17); // Thu Dec 17 2026

  it('aggregates unlimited multiple sessions on the same day and ignores planned sessions', () => {
    const sessions: WorkoutSession[] = [
      makeSession({ id: 's1', dateKey: '2026-12-17', actualDuration: 600, completedSets: 6, completedReps: 90 }),
      makeSession({ id: 's2', dateKey: '2026-12-17', actualDuration: 900, completedSets: 9, completedReps: 120 }),
      makeSession({ id: 's3', dateKey: '2026-12-17', status: 'planned', actualDuration: 0 }),
    ];

    const weekStats = calculatePeriodStats(sessions, 'week', today, today);
    expect(weekStats.buckets).toHaveLength(7);
    expect(weekStats.totals.sessionsCount).toBe(2);
    expect(weekStats.totals.totalSeconds).toBe(1500);
    expect(weekStats.totals.totalSets).toBe(15);
    expect(weekStats.totals.totalReps).toBe(210);
    expect(weekStats.totals.activeDays).toBe(1);

    const thursdayBucket = weekStats.buckets.find((b) => b.key === '2026-12-17');
    expect(thursdayBucket?.sessionsCount).toBe(2);
    expect(thursdayBucket?.totalMinutes).toBe(25);
  });

  it('aggregates monthly and yearly buckets accurately', () => {
    const sessions: WorkoutSession[] = [
      makeSession({ id: 's1', dateKey: '2026-01-10', actualDuration: 1200 }),
      makeSession({ id: 's2', dateKey: '2026-12-05', actualDuration: 600 }),
      makeSession({ id: 's3', dateKey: '2026-12-17', actualDuration: 1800 }),
    ];

    const monthStats = calculatePeriodStats(sessions, 'month', today, today);
    expect(monthStats.buckets).toHaveLength(31);
    expect(monthStats.totals.sessionsCount).toBe(2);
    expect(monthStats.totals.totalSeconds).toBe(2400);

    const yearStats = calculatePeriodStats(sessions, 'year', today, today);
    expect(yearStats.buckets).toHaveLength(12);
    expect(yearStats.totals.sessionsCount).toBe(3);
    expect(yearStats.buckets[0].sessionsCount).toBe(1); // Jan
    expect(yearStats.buckets[11].sessionsCount).toBe(2); // Dec
  });

  it('calculates current and longest streaks across month boundaries', () => {
    const sessions: WorkoutSession[] = [
      makeSession({ id: 'a', dateKey: '2026-11-29' }),
      makeSession({ id: 'b', dateKey: '2026-11-30' }),
      makeSession({ id: 'c', dateKey: '2026-12-01' }),
      makeSession({ id: 'd', dateKey: '2026-12-02' }),
      makeSession({ id: 'e', dateKey: '2026-12-15' }),
      makeSession({ id: 'f', dateKey: '2026-12-16' }),
      makeSession({ id: 'g', dateKey: '2026-12-17' }),
    ];

    const streaks = calculateStreaks(sessions, today);
    expect(streaks.currentStreak).toBe(3);
    expect(streaks.longestStreak).toBe(4);
  });

  it('builds month heatmap with Monday-first leading offset and intensity levels', () => {
    const sessions: WorkoutSession[] = [
      makeSession({ id: 's1', dateKey: '2026-12-17', actualDuration: 2400 }), // 40m -> lvl 3
    ];
    const heatmap = buildMonthHeatmap(sessions, today, today);
    expect(heatmap.days).toHaveLength(31);
    const day17 = heatmap.days.find((d) => d.dayOfMonth === 17);
    expect(day17?.level).toBe(3);
    expect(day17?.isToday).toBe(true);
  });
});
