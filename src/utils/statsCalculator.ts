import type {
  ExerciseCategory,
  HeatmapDay,
  PeriodStats,
  StatsBucket,
  StatsPeriod,
  TopExerciseStat,
  WorkoutSession,
} from '../types/workout';
import { parseDateKey, toLocalDateKey } from './workoutEngine';

const WEEKDAY_SHORT = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const WEEKDAY_FULL = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'];

function isRecordedSession(s: WorkoutSession): boolean {
  return s.status === 'completed' || s.status === 'partial';
}

function getMondayOfWeek(date: Date): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay(); // 0=Sun..6=Sat
  const diffToMon = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diffToMon);
  return d;
}

export function shiftAnchorDate(anchor: Date, period: StatsPeriod, delta: number): Date {
  const d = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate());
  if (period === 'week') {
    d.setDate(d.getDate() + delta * 7);
  } else if (period === 'month') {
    d.setMonth(d.getMonth() + delta, 1);
  } else {
    d.setFullYear(d.getFullYear() + delta, 0, 1);
  }
  return d;
}

export function calculateStreaks(
  sessions: WorkoutSession[],
  today: Date = new Date()
): { currentStreak: number; longestStreak: number } {
  const uniqueDays = Array.from(
    new Set(sessions.filter(isRecordedSession).map((s) => s.dateKey))
  ).sort();

  if (uniqueDays.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  let longestStreak = 1;
  let running = 1;

  for (let i = 1; i < uniqueDays.length; i++) {
    const prev = parseDateKey(uniqueDays[i - 1]);
    const curr = parseDateKey(uniqueDays[i]);
    const diff = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
    if (diff === 1) {
      running += 1;
      if (running > longestStreak) longestStreak = running;
    } else if (diff > 1) {
      running = 1;
    }
  }

  const daySet = new Set(uniqueDays);
  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (!daySet.has(toLocalDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let currentStreak = 0;
  while (daySet.has(toLocalDateKey(cursor))) {
    currentStreak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return { currentStreak, longestStreak };
}

export function calculatePeriodStats(
  sessions: WorkoutSession[],
  period: StatsPeriod,
  anchorDate: Date = new Date(),
  today: Date = new Date()
): PeriodStats {
  const recorded = sessions.filter(isRecordedSession);
  const todayKey = toLocalDateKey(today);
  const buckets: StatsBucket[] = [];
  let periodLabel = '';
  let inPeriodSessions: WorkoutSession[] = [];

  if (period === 'week') {
    const monday = getMondayOfWeek(anchorDate);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);

    const fmtDM = (d: Date) =>
      `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
    periodLabel = `Tuần ${fmtDM(monday)} – ${fmtDM(sunday)}/${sunday.getFullYear()}`;

    const keySet = new Set<string>();
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const key = toLocalDateKey(d);
      keySet.add(key);
      buckets.push({
        key,
        label: `${WEEKDAY_FULL[i]} (${fmtDM(d)})`,
        shortLabel: WEEKDAY_SHORT[i],
        sessionsCount: 0,
        totalSeconds: 0,
        totalMinutes: 0,
        totalSets: 0,
        totalReps: 0,
        isCurrent: key === todayKey,
      });
    }

    inPeriodSessions = recorded.filter((s) => keySet.has(s.dateKey));
    const bucketMap = new Map(buckets.map((b) => [b.key, b]));
    for (const s of inPeriodSessions) {
      const b = bucketMap.get(s.dateKey);
      if (!b) continue;
      b.sessionsCount += 1;
      b.totalSeconds += s.actualDuration;
      b.totalSets += s.completedSets;
      b.totalReps += s.completedReps;
    }
  } else if (period === 'month') {
    const year = anchorDate.getFullYear();
    const month = anchorDate.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}`;
    periodLabel = `Tháng ${month + 1} / ${year}`;

    for (let day = 1; day <= daysInMonth; day++) {
      const key = `${monthPrefix}-${String(day).padStart(2, '0')}`;
      buckets.push({
        key,
        label: `Ngày ${day}/${month + 1}`,
        shortLabel: String(day),
        sessionsCount: 0,
        totalSeconds: 0,
        totalMinutes: 0,
        totalSets: 0,
        totalReps: 0,
        isCurrent: key === todayKey,
      });
    }

    inPeriodSessions = recorded.filter((s) => s.dateKey.startsWith(monthPrefix));
    const bucketMap = new Map(buckets.map((b) => [b.key, b]));
    for (const s of inPeriodSessions) {
      const b = bucketMap.get(s.dateKey);
      if (!b) continue;
      b.sessionsCount += 1;
      b.totalSeconds += s.actualDuration;
      b.totalSets += s.completedSets;
      b.totalReps += s.completedReps;
    }
  } else {
    const year = anchorDate.getFullYear();
    const yearPrefix = `${year}-`;
    const currentMonthKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
    periodLabel = `Năm ${year}`;

    for (let m = 1; m <= 12; m++) {
      const key = `${year}-${String(m).padStart(2, '0')}`;
      buckets.push({
        key,
        label: `Tháng ${m}/${year}`,
        shortLabel: `T${m}`,
        sessionsCount: 0,
        totalSeconds: 0,
        totalMinutes: 0,
        totalSets: 0,
        totalReps: 0,
        isCurrent: key === currentMonthKey,
      });
    }

    inPeriodSessions = recorded.filter((s) => s.dateKey.startsWith(yearPrefix));
    const bucketMap = new Map(buckets.map((b) => [b.key, b]));
    for (const s of inPeriodSessions) {
      const monthKey = s.dateKey.slice(0, 7);
      const b = bucketMap.get(monthKey);
      if (!b) continue;
      b.sessionsCount += 1;
      b.totalSeconds += s.actualDuration;
      b.totalSets += s.completedSets;
      b.totalReps += s.completedReps;
    }
  }

  for (const b of buckets) {
    b.totalMinutes = Math.round((b.totalSeconds / 60) * 10) / 10;
  }

  const totalSeconds = inPeriodSessions.reduce((acc, s) => acc + s.actualDuration, 0);
  const totalSets = inPeriodSessions.reduce((acc, s) => acc + s.completedSets, 0);
  const totalReps = inPeriodSessions.reduce((acc, s) => acc + s.completedReps, 0);
  const activeDays = new Set(inPeriodSessions.map((s) => s.dateKey)).size;

  // Top exercises in selected period
  const exMap = new Map<
    string,
    {
      name: string;
      category: ExerciseCategory;
      sessionIds: Set<string>;
      totalSets: number;
      totalReps: number;
      totalWorkSeconds: number;
    }
  >();

  for (const session of inPeriodSessions) {
    for (const item of session.items) {
      const key = item.name.trim().toLowerCase();
      const existing = exMap.get(key);
      if (existing) {
        existing.sessionIds.add(session.id);
        existing.totalSets += item.sets;
        existing.totalReps += item.sets * item.reps;
        existing.totalWorkSeconds += item.sets * item.workDuration;
      } else {
        exMap.set(key, {
          name: item.name,
          category: item.category,
          sessionIds: new Set([session.id]),
          totalSets: item.sets,
          totalReps: item.sets * item.reps,
          totalWorkSeconds: item.sets * item.workDuration,
        });
      }
    }
  }

  const topExercises: TopExerciseStat[] = Array.from(exMap.values())
    .map((entry) => ({
      name: entry.name,
      category: entry.category,
      sessionsCount: entry.sessionIds.size,
      totalSets: entry.totalSets,
      totalReps: entry.totalReps,
      totalWorkSeconds: entry.totalWorkSeconds,
    }))
    .sort((a, b) => b.totalWorkSeconds - a.totalWorkSeconds || b.totalSets - a.totalSets)
    .slice(0, 6);

  return {
    period,
    periodLabel,
    buckets,
    totals: {
      sessionsCount: inPeriodSessions.length,
      totalSeconds,
      totalSets,
      totalReps,
      avgDurationSeconds:
        inPeriodSessions.length > 0 ? Math.round(totalSeconds / inPeriodSessions.length) : 0,
      activeDays,
    },
    streaks: calculateStreaks(recorded, today),
    topExercises,
  };
}

export function buildMonthHeatmap(
  sessions: WorkoutSession[],
  anchorDate: Date = new Date(),
  today: Date = new Date()
): { leadingEmptyDays: number; days: HeatmapDay[] } {
  const year = anchorDate.getFullYear();
  const month = anchorDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayKey = toLocalDateKey(today);

  // Monday-first grid offset (0 for Monday .. 6 for Sunday)
  const firstWeekday = firstDay.getDay();
  const leadingEmptyDays = firstWeekday === 0 ? 6 : firstWeekday - 1;

  const byDate = new Map<string, { count: number; seconds: number }>();
  for (const s of sessions) {
    if (!isRecordedSession(s)) continue;
    const prev = byDate.get(s.dateKey) ?? { count: 0, seconds: 0 };
    byDate.set(s.dateKey, {
      count: prev.count + 1,
      seconds: prev.seconds + s.actualDuration,
    });
  }

  const days: HeatmapDay[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const info = byDate.get(dateKey);
    const count = info?.count ?? 0;
    const minutes = Math.round(((info?.seconds ?? 0) / 60) * 10) / 10;
    let level: 0 | 1 | 2 | 3 = 0;
    if (count > 0) {
      if (minutes >= 35 || count >= 3) level = 3;
      else if (minutes >= 15 || count >= 2) level = 2;
      else level = 1;
    }
    days.push({
      dateKey,
      dayOfMonth: d,
      sessionsCount: count,
      totalMinutes: minutes,
      level,
      isToday: dateKey === todayKey,
    });
  }

  return { leadingEmptyDays, days };
}
