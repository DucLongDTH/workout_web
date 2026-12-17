import { describe, expect, it } from 'vitest';
import type { SessionExerciseItem } from '../types/workout';
import {
  buildWorkoutTimeline,
  calculateExerciseDuration,
  calculateSessionSummary,
  formatClock,
  formatDurationVietnamese,
} from './workoutEngine';

const sampleItems: SessionExerciseItem[] = [
  {
    uid: 'u1',
    exerciseId: 'ex1',
    name: 'Chống đẩy',
    workDuration: 40,
    restBetweenSets: 15,
    sets: 3,
    reps: 15,
    category: 'Ngực',
  },
  {
    uid: 'u2',
    exerciseId: 'ex2',
    name: 'Squat',
    workDuration: 45,
    restBetweenSets: 20,
    sets: 2,
    reps: 20,
    category: 'Chân',
  },
];

describe('workoutEngine', () => {
  it('calculates single exercise duration including rest between sets only', () => {
    // 3 sets * 40s + 2 rests * 15s = 120 + 30 = 150s
    expect(calculateExerciseDuration(sampleItems[0])).toBe(150);
    // 1 set -> no set rest
    expect(calculateExerciseDuration({ workDuration: 30, restBetweenSets: 20, sets: 1 })).toBe(30);
  });

  it('calculates total session summary with separate restBetweenSets and restBetweenExercises', () => {
    const summary = calculateSessionSummary(sampleItems, 30, 0);
    // Exercise 1: 3*40 + 2*15 = 150s (work 120, rest 30)
    // Exercise 2: 2*45 + 1*20 = 110s (work 90, rest 20)
    // Transition rest: 1*30 = 30s
    expect(summary.totalExercises).toBe(2);
    expect(summary.totalSets).toBe(5);
    expect(summary.totalReps).toBe(3 * 15 + 2 * 20); // 85
    expect(summary.totalWorkSeconds).toBe(210);
    expect(summary.totalRestSeconds).toBe(80);
    expect(summary.totalDurationSeconds).toBe(290);
  });

  it('builds exact workout timeline without trailing rest after the final set', () => {
    const steps = buildWorkoutTimeline(sampleItems, 30, 5);
    expect(steps.map((s) => `${s.phase}:${s.duration}`)).toEqual([
      'GET_READY:5',
      'WORK:40',
      'REST_SET:15',
      'WORK:40',
      'REST_SET:15',
      'WORK:40',
      'REST_EXERCISE:30',
      'WORK:45',
      'REST_SET:20',
      'WORK:45',
    ]);
    // Sum of all step durations must match summary with getReadyDuration = 5
    const sum = steps.reduce((acc, s) => acc + s.duration, 0);
    expect(sum).toBe(calculateSessionSummary(sampleItems, 30, 5).totalDurationSeconds);
  });

  it('skips zero-second rests cleanly in timeline', () => {
    const noRestItems: SessionExerciseItem[] = [
      { ...sampleItems[0], sets: 2, restBetweenSets: 0 },
      { ...sampleItems[1], sets: 1, restBetweenSets: 0 },
    ];
    const steps = buildWorkoutTimeline(noRestItems, 0, 0);
    expect(steps.map((s) => s.phase)).toEqual(['WORK', 'WORK', 'WORK']);
  });

  it('formats clocks and Vietnamese duration strings cleanly', () => {
    expect(formatClock(0)).toBe('00:00');
    expect(formatClock(65)).toBe('01:05');
    expect(formatClock(3661)).toBe('1:01:01');
    expect(formatDurationVietnamese(45)).toBe('45 giây');
    expect(formatDurationVietnamese(150)).toBe('2p 30s');
    expect(formatDurationVietnamese(3900)).toBe('1g 5p');
  });
});
