import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  writeBatch,
  type Firestore,
} from 'firebase/firestore';
import {
  DEFAULT_USER_SETTINGS,
  type Exercise,
  type UserSettings,
  type WorkoutRoutine,
  type WorkoutSession,
} from '../types/workout';

export interface WorkoutRepository {
  getExercises(): Promise<Exercise[]>;
  saveExercise(exercise: Exercise): Promise<void>;
  deleteExercise(id: string): Promise<void>;

  getSessions(): Promise<WorkoutSession[]>;
  saveSession(session: WorkoutSession): Promise<void>;
  deleteSession(id: string): Promise<void>;

  getRoutines(): Promise<WorkoutRoutine[]>;
  saveRoutine(routine: WorkoutRoutine): Promise<void>;
  deleteRoutine(id: string): Promise<void>;

  getSettings(): Promise<UserSettings>;
  saveSettings(settings: UserSettings): Promise<void>;
}

const STORAGE_KEYS = {
  exercises: 'fitpulse_v1_exercises',
  sessions: 'fitpulse_v1_sessions',
  routines: 'fitpulse_v1_routines',
  settings: 'fitpulse_v1_settings',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors in restricted browsing modes
  }
}

function stripUndefined<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj)) as T;
}

export class LocalWorkoutRepository implements WorkoutRepository {
  async getExercises(): Promise<Exercise[]> {
    const items = readStorage<Exercise[]>(STORAGE_KEYS.exercises, []);
    return items.sort((a, b) => b.updatedAt - a.updatedAt);
  }

  async saveExercise(exercise: Exercise): Promise<void> {
    const items = readStorage<Exercise[]>(STORAGE_KEYS.exercises, []);
    const idx = items.findIndex((x) => x.id === exercise.id);
    if (idx >= 0) {
      items[idx] = exercise;
    } else {
      items.unshift(exercise);
    }
    writeStorage(STORAGE_KEYS.exercises, items);
  }

  async deleteExercise(id: string): Promise<void> {
    const items = readStorage<Exercise[]>(STORAGE_KEYS.exercises, []);
    writeStorage(
      STORAGE_KEYS.exercises,
      items.filter((x) => x.id !== id)
    );
  }

  async getSessions(): Promise<WorkoutSession[]> {
    const items = readStorage<WorkoutSession[]>(STORAGE_KEYS.sessions, []);
    return items.sort((a, b) => b.createdAt - a.createdAt);
  }

  async saveSession(session: WorkoutSession): Promise<void> {
    const items = readStorage<WorkoutSession[]>(STORAGE_KEYS.sessions, []);
    const idx = items.findIndex((x) => x.id === session.id);
    if (idx >= 0) {
      items[idx] = session;
    } else {
      items.unshift(session);
    }
    writeStorage(STORAGE_KEYS.sessions, items);
  }

  async deleteSession(id: string): Promise<void> {
    const items = readStorage<WorkoutSession[]>(STORAGE_KEYS.sessions, []);
    writeStorage(
      STORAGE_KEYS.sessions,
      items.filter((x) => x.id !== id)
    );
  }

  async getRoutines(): Promise<WorkoutRoutine[]> {
    const items = readStorage<WorkoutRoutine[]>(STORAGE_KEYS.routines, []);
    return items.sort((a, b) => b.createdAt - a.createdAt);
  }

  async saveRoutine(routine: WorkoutRoutine): Promise<void> {
    const items = readStorage<WorkoutRoutine[]>(STORAGE_KEYS.routines, []);
    const idx = items.findIndex((x) => x.id === routine.id);
    if (idx >= 0) {
      items[idx] = routine;
    } else {
      items.unshift(routine);
    }
    writeStorage(STORAGE_KEYS.routines, items);
  }

  async deleteRoutine(id: string): Promise<void> {
    const items = readStorage<WorkoutRoutine[]>(STORAGE_KEYS.routines, []);
    writeStorage(
      STORAGE_KEYS.routines,
      items.filter((x) => x.id !== id)
    );
  }

  async getSettings(): Promise<UserSettings> {
    const saved = readStorage<Partial<UserSettings>>(STORAGE_KEYS.settings, {});
    return { ...DEFAULT_USER_SETTINGS, ...saved };
  }

  async saveSettings(settings: UserSettings): Promise<void> {
    writeStorage(STORAGE_KEYS.settings, settings);
    try {
      localStorage.setItem('fitpulse_theme', settings.theme);
    } catch {
      // ignore
    }
  }
}

export class FirestoreWorkoutRepository implements WorkoutRepository {
  private readonly db: Firestore;
  private readonly uid: string;

  constructor(db: Firestore, uid: string) {
    this.db = db;
    this.uid = uid;
  }

  private userDoc() {
    return doc(this.db, 'users', this.uid);
  }

  private subCollection(name: 'exercises' | 'sessions' | 'routines') {
    return collection(this.db, 'users', this.uid, name);
  }

  async getExercises(): Promise<Exercise[]> {
    const snap = await getDocs(query(this.subCollection('exercises'), orderBy('updatedAt', 'desc')));
    return snap.docs.map((d) => d.data() as Exercise);
  }

  async saveExercise(exercise: Exercise): Promise<void> {
    await setDoc(doc(this.subCollection('exercises'), exercise.id), stripUndefined(exercise));
  }

  async deleteExercise(id: string): Promise<void> {
    await deleteDoc(doc(this.subCollection('exercises'), id));
  }

  async getSessions(): Promise<WorkoutSession[]> {
    const snap = await getDocs(query(this.subCollection('sessions'), orderBy('createdAt', 'desc')));
    return snap.docs.map((d) => d.data() as WorkoutSession);
  }

  async saveSession(session: WorkoutSession): Promise<void> {
    await setDoc(doc(this.subCollection('sessions'), session.id), stripUndefined(session));
  }

  async deleteSession(id: string): Promise<void> {
    await deleteDoc(doc(this.subCollection('sessions'), id));
  }

  async getRoutines(): Promise<WorkoutRoutine[]> {
    const snap = await getDocs(query(this.subCollection('routines'), orderBy('createdAt', 'desc')));
    return snap.docs.map((d) => d.data() as WorkoutRoutine);
  }

  async saveRoutine(routine: WorkoutRoutine): Promise<void> {
    await setDoc(doc(this.subCollection('routines'), routine.id), stripUndefined(routine));
  }

  async deleteRoutine(id: string): Promise<void> {
    await deleteDoc(doc(this.subCollection('routines'), id));
  }

  async getSettings(): Promise<UserSettings> {
    const snap = await getDoc(this.userDoc());
    if (!snap.exists()) return { ...DEFAULT_USER_SETTINGS };
    const data = snap.data() as { settings?: Partial<UserSettings> };
    return { ...DEFAULT_USER_SETTINGS, ...(data.settings ?? {}) };
  }

  async saveSettings(settings: UserSettings): Promise<void> {
    await setDoc(this.userDoc(), { settings: stripUndefined(settings), updatedAt: Date.now() }, { merge: true });
    try {
      localStorage.setItem('fitpulse_theme', settings.theme);
    } catch {
      // ignore
    }
  }
}

export async function syncLocalDataToFirestore(db: Firestore, uid: string): Promise<{
  exercises: number;
  sessions: number;
  routines: number;
}> {
  const local = new LocalWorkoutRepository();
  const [exercises, sessions, routines, settings] = await Promise.all([
    local.getExercises(),
    local.getSessions(),
    local.getRoutines(),
    local.getSettings(),
  ]);

  const batch = writeBatch(db);
  for (const ex of exercises) {
    batch.set(doc(db, 'users', uid, 'exercises', ex.id), stripUndefined(ex), { merge: true });
  }
  for (const s of sessions) {
    batch.set(doc(db, 'users', uid, 'sessions', s.id), stripUndefined(s), { merge: true });
  }
  for (const r of routines) {
    batch.set(doc(db, 'users', uid, 'routines', r.id), stripUndefined(r), { merge: true });
  }
  batch.set(doc(db, 'users', uid), { settings: stripUndefined(settings), updatedAt: Date.now() }, { merge: true });
  await batch.commit();

  return {
    exercises: exercises.length,
    sessions: sessions.length,
    routines: routines.length,
  };
}
