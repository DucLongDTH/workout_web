import type { SessionExerciseItem, WorkoutStep } from '../types/workout';

export interface SessionSummary {
  totalExercises: number;
  totalSets: number;
  totalReps: number;
  totalWorkSeconds: number;
  totalRestSeconds: number;
  totalDurationSeconds: number;
}

export function createId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 12)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Format local calendar date as YYYY-MM-DD (avoids UTC midnight shift).
 */
export function toLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

/**
 * Tổng thời gian riêng của 1 bài tập:
 * sets * workDuration + max(0, sets - 1) * restBetweenSets
 */
export function calculateExerciseDuration(item: {
  workDuration: number;
  restBetweenSets: number;
  sets: number;
}): number {
  const sets = Math.max(1, Math.floor(item.sets));
  const work = Math.max(0, Math.floor(item.workDuration));
  const restSet = Math.max(0, Math.floor(item.restBetweenSets));
  return sets * work + Math.max(0, sets - 1) * restSet;
}

/**
 * Tổng hợp thông số của cả buổi tập (bao gồm nghỉ giữa các set và nghỉ chuyển bài).
 */
export function calculateSessionSummary(
  items: Pick<SessionExerciseItem, 'workDuration' | 'restBetweenSets' | 'sets' | 'reps'>[],
  restBetweenExercises: number,
  getReadyDuration = 0
): SessionSummary {
  if (items.length === 0) {
    return {
      totalExercises: 0,
      totalSets: 0,
      totalReps: 0,
      totalWorkSeconds: 0,
      totalRestSeconds: 0,
      totalDurationSeconds: 0,
    };
  }

  let totalSets = 0;
  let totalReps = 0;
  let totalWorkSeconds = 0;
  let totalSetRestSeconds = 0;

  for (const item of items) {
    const sets = Math.max(1, Math.floor(item.sets));
    const reps = Math.max(0, Math.floor(item.reps));
    const work = Math.max(0, Math.floor(item.workDuration));
    const restSet = Math.max(0, Math.floor(item.restBetweenSets));

    totalSets += sets;
    totalReps += sets * reps;
    totalWorkSeconds += sets * work;
    totalSetRestSeconds += Math.max(0, sets - 1) * restSet;
  }

  const transitionRest = Math.max(0, items.length - 1) * Math.max(0, Math.floor(restBetweenExercises));
  const totalRestSeconds = totalSetRestSeconds + transitionRest;
  const ready = Math.max(0, Math.floor(getReadyDuration));

  return {
    totalExercises: items.length,
    totalSets,
    totalReps,
    totalWorkSeconds,
    totalRestSeconds,
    totalDurationSeconds: totalWorkSeconds + totalRestSeconds + ready,
  };
}

/**
 * Biên dịch buổi tập thành chuỗi các bước đếm ngược tuần tự:
 * GET_READY -> [WORK -> REST_SET -> ... -> WORK] -> REST_EXERCISE -> ...
 * Không sinh bước nghỉ thừa sau set cuối của bài cuối cùng.
 */
export function buildWorkoutTimeline(
  items: SessionExerciseItem[],
  restBetweenExercises: number,
  getReadyDuration = 5
): WorkoutStep[] {
  if (items.length === 0) return [];

  const steps: WorkoutStep[] = [];
  const totalExercises = items.length;
  const ready = Math.max(0, Math.floor(getReadyDuration));
  const restEx = Math.max(0, Math.floor(restBetweenExercises));

  if (ready > 0) {
    steps.push({
      id: 'step_get_ready',
      phase: 'GET_READY',
      duration: ready,
      exerciseIndex: 0,
      totalExercises,
      exerciseName: items[0].name,
      category: items[0].category,
      notes: items[0].notes,
      illustrationId: items[0].illustrationId,
      setNumber: 1,
      totalSets: Math.max(1, Math.floor(items[0].sets)),
      reps: Math.max(0, Math.floor(items[0].reps)),
      nextExerciseName: items[0].name,
      nextCategory: items[0].category,
      nextNotes: items[0].notes,
      nextIllustrationId: items[0].illustrationId,
      nextSetNumber: 1,
    });
  }

  items.forEach((item, exIndex) => {
    const sets = Math.max(1, Math.floor(item.sets));
    const work = Math.max(1, Math.floor(item.workDuration));
    const restSet = Math.max(0, Math.floor(item.restBetweenSets));
    const reps = Math.max(0, Math.floor(item.reps));
    const nextExercise = items[exIndex + 1];

    for (let s = 1; s <= sets; s++) {
      const isLastSetOfExercise = s === sets;
      const isLastExercise = exIndex === totalExercises - 1;

      steps.push({
        id: `step_work_${exIndex}_${s}`,
        phase: 'WORK',
        duration: work,
        exerciseIndex: exIndex,
        totalExercises,
        exerciseName: item.name,
        category: item.category,
        notes: item.notes,
        illustrationId: item.illustrationId,
        setNumber: s,
        totalSets: sets,
        reps,
        nextExerciseName: !isLastSetOfExercise
          ? item.name
          : nextExercise
            ? nextExercise.name
            : undefined,
        nextCategory: !isLastSetOfExercise
          ? item.category
          : nextExercise
            ? nextExercise.category
            : undefined,
        nextNotes: !isLastSetOfExercise
          ? item.notes
          : nextExercise
            ? nextExercise.notes
            : undefined,
        nextIllustrationId: !isLastSetOfExercise
          ? item.illustrationId
          : nextExercise
            ? nextExercise.illustrationId
            : undefined,
        nextSetNumber: !isLastSetOfExercise ? s + 1 : nextExercise ? 1 : undefined,
      });

      if (!isLastSetOfExercise && restSet > 0) {
        steps.push({
          id: `step_rest_set_${exIndex}_${s}`,
          phase: 'REST_SET',
          duration: restSet,
          exerciseIndex: exIndex,
          totalExercises,
          exerciseName: item.name,
          category: item.category,
          notes: item.notes,
          illustrationId: item.illustrationId,
          setNumber: s,
          totalSets: sets,
          reps,
          nextExerciseName: item.name,
          nextCategory: item.category,
          nextNotes: item.notes,
          nextIllustrationId: item.illustrationId,
          nextSetNumber: s + 1,
        });
      }

      if (isLastSetOfExercise && !isLastExercise && restEx > 0) {
        steps.push({
          id: `step_rest_ex_${exIndex}`,
          phase: 'REST_EXERCISE',
          duration: restEx,
          exerciseIndex: exIndex,
          totalExercises,
          exerciseName: item.name,
          category: item.category,
          notes: item.notes,
          illustrationId: item.illustrationId,
          setNumber: s,
          totalSets: sets,
          reps: Math.max(0, Math.floor(nextExercise.reps)),
          nextExerciseName: nextExercise.name,
          nextCategory: nextExercise.category,
          nextNotes: nextExercise.notes,
          nextIllustrationId: nextExercise.illustrationId,
          nextSetNumber: 1,
        });
      }
    }
  });

  return steps;
}

export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.ceil(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatDurationVietnamese(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;

  if (hrs > 0) {
    return mins > 0 ? `${hrs}g ${mins}p` : `${hrs} giờ`;
  }
  if (mins > 0) {
    return secs > 0 ? `${mins}p ${secs}s` : `${mins} phút`;
  }
  return `${secs} giây`;
}

export function generateDefaultSessionName(date: Date = new Date()): string {
  const hour = date.getHours();
  const timeOfDay =
    hour < 11 ? 'Buổi tập sáng' : hour < 14 ? 'Buổi tập trưa' : hour < 18 ? 'Buổi tập chiều' : 'Buổi tập tối';
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${timeOfDay} ${day}/${month}`;
}

export function formatVietnameseDateLabel(dateKey: string, todayKey: string = toLocalDateKey()): string {
  if (dateKey === todayKey) return 'Hôm nay';
  const target = parseDateKey(dateKey);
  const today = parseDateKey(todayKey);
  const diffDays = Math.round((today.getTime() - target.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 1) return 'Hôm qua';

  const weekdays = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
  const wd = weekdays[target.getDay()];
  const dd = String(target.getDate()).padStart(2, '0');
  const mm = String(target.getMonth() + 1).padStart(2, '0');
  return `${wd}, ${dd}/${mm}/${target.getFullYear()}`;
}
