export type ExerciseCategory =
  | 'Toàn thân'
  | 'Ngực'
  | 'Lưng'
  | 'Chân'
  | 'Bụng'
  | 'Vai & Tay'
  | 'Cardio';

export const EXERCISE_CATEGORIES: ExerciseCategory[] = [
  'Toàn thân',
  'Ngực',
  'Lưng',
  'Chân',
  'Bụng',
  'Vai & Tay',
  'Cardio',
];

export type ExerciseIllustrationId =
  | 'jumping_jacks'
  | 'oblique_crunch'
  | 'squat_cross_kick'
  | 'high_knees'
  | 'jumping_squat'
  | 'knee_pushup'
  | 'mountain_climbers'
  | 'seated_knee_tucks'
  | 'forearm_plank'
  | 'reverse_crunch'
  | 'lying_leg_raises'
  | 'pushup'
  | 'squat'
  | 'lunges'
  | 'generic_cardio'
  | 'generic_core'
  | 'generic_upper'
  | 'generic_lower';

export interface Exercise {
  id: string;
  name: string;
  workDuration: number; // giây tập mỗi set
  restBetweenSets: number; // giây nghỉ giữa các set của bài này
  sets: number;
  reps: number;
  category: ExerciseCategory;
  notes?: string;
  illustrationId?: ExerciseIllustrationId;
  createdAt: number;
  updatedAt: number;
}

export interface SessionExerciseItem {
  uid: string; // unique instance id trong buổi tập (hỗ trợ thêm 1 bài nhiều lần)
  exerciseId: string;
  name: string;
  workDuration: number;
  restBetweenSets: number;
  sets: number;
  reps: number;
  category: ExerciseCategory;
  notes?: string;
  illustrationId?: ExerciseIllustrationId;
}

export interface WorkoutRoutine {
  id: string;
  name: string;
  restBetweenExercises: number;
  items: SessionExerciseItem[];
  createdAt: number;
}

export type SessionStatus = 'planned' | 'completed' | 'partial';

export interface WorkoutSession {
  id: string;
  name: string;
  dateKey: string; // YYYY-MM-DD theo múi giờ cục bộ
  status: SessionStatus;
  restBetweenExercises: number; // giây nghỉ chuyển giữa 2 bài tập
  estimatedDuration: number; // giây dự kiến (không gồm get-ready)
  actualDuration: number; // giây thực tế đã tập
  totalExercises: number;
  totalSets: number;
  completedSets: number;
  totalReps: number;
  completedReps: number;
  items: SessionExerciseItem[];
  startedAt?: number;
  completedAt?: number;
  createdAt: number;
}

export type WorkoutStepPhase = 'GET_READY' | 'WORK' | 'REST_SET' | 'REST_EXERCISE';

export interface WorkoutStep {
  id: string;
  phase: WorkoutStepPhase;
  duration: number; // giây
  exerciseIndex: number; // 0-based index trong items
  totalExercises: number;
  exerciseName: string;
  category?: ExerciseCategory;
  notes?: string;
  illustrationId?: ExerciseIllustrationId;
  setNumber: number; // 1-based set
  totalSets: number;
  reps: number;
  nextExerciseName?: string;
  nextCategory?: ExerciseCategory;
  nextNotes?: string;
  nextIllustrationId?: ExerciseIllustrationId;
  nextSetNumber?: number;
}

export type ThemePreference = 'light' | 'dark' | 'system';

export interface UserSettings {
  theme: ThemePreference;
  defaultRestBetweenExercises: number; // giây
  getReadyDuration: number; // giây chuẩn bị trước khi bắt đầu bài 1
  voiceEnabled: boolean;
  tickSoundEnabled: boolean;
  volume: number; // 0..1
}

export const DEFAULT_USER_SETTINGS: UserSettings = {
  theme: 'system',
  defaultRestBetweenExercises: 30,
  getReadyDuration: 5,
  voiceEnabled: true,
  tickSoundEnabled: true,
  volume: 0.85,
};

export type StatsPeriod = 'week' | 'month' | 'year';

export interface StatsBucket {
  key: string;
  label: string;
  shortLabel: string;
  sessionsCount: number;
  totalSeconds: number;
  totalMinutes: number;
  totalSets: number;
  totalReps: number;
  isCurrent: boolean;
}

export interface TopExerciseStat {
  name: string;
  category: ExerciseCategory;
  sessionsCount: number;
  totalSets: number;
  totalReps: number;
  totalWorkSeconds: number;
}

export interface PeriodStats {
  period: StatsPeriod;
  periodLabel: string;
  buckets: StatsBucket[];
  totals: {
    sessionsCount: number;
    totalSeconds: number;
    totalSets: number;
    totalReps: number;
    avgDurationSeconds: number;
    activeDays: number;
  };
  streaks: {
    currentStreak: number;
    longestStreak: number;
  };
  topExercises: TopExerciseStat[];
}

export interface HeatmapDay {
  dateKey: string;
  dayOfMonth: number;
  sessionsCount: number;
  totalMinutes: number;
  level: 0 | 1 | 2 | 3;
  isToday: boolean;
}
