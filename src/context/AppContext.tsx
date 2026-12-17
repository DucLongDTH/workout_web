import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { PRESET_EXERCISES } from '../data/presetExercises';
import { auth, db, googleProvider, isFirebaseConfigured } from '../lib/firebase';
import { audioEngine } from '../services/audioEngine';
import {
  FirestoreWorkoutRepository,
  LocalWorkoutRepository,
  syncLocalDataToFirestore,
  type WorkoutRepository,
} from '../services/repository';
import {
  DEFAULT_USER_SETTINGS,
  type Exercise,
  type ThemePreference,
  type UserSettings,
  type WorkoutRoutine,
  type WorkoutSession,
} from '../types/workout';
import { createId } from '../utils/workoutEngine';

export type ActiveTab = 'sessions' | 'exercises' | 'stats' | 'settings';

interface AppContextValue {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;

  user: User | null;
  authLoading: boolean;
  firebaseReady: boolean;
  storageMode: 'cloud' | 'local';

  exercises: Exercise[];
  sessions: WorkoutSession[];
  routines: WorkoutRoutine[];
  settings: UserSettings;
  dataLoading: boolean;

  activePlayerSession: WorkoutSession | null;
  startPlayer: (session: WorkoutSession) => void;
  closePlayer: () => void;

  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;

  saveExercise: (exercise: Exercise) => Promise<void>;
  deleteExercise: (id: string) => Promise<void>;
  seedPresetExercises: () => Promise<number>;

  saveSession: (session: WorkoutSession) => Promise<void>;
  deleteSession: (id: string) => Promise<void>;

  saveRoutine: (routine: WorkoutRoutine) => Promise<void>;
  deleteRoutine: (id: string) => Promise<void>;

  updateSettings: (partial: Partial<UserSettings>) => Promise<void>;
  resolvedTheme: 'light' | 'dark';
  toggleQuickTheme: () => void;

  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  syncLocalToCloud: () => Promise<void>;

  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function resolveThemeMode(pref: ThemePreference): 'light' | 'dark' {
  if (pref === 'light' || pref === 'dark') return pref;
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('sessions');
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(isFirebaseConfigured);

  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  const [routines, setRoutines] = useState<WorkoutRoutine[]>([]);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_USER_SETTINGS);
  const [dataLoading, setDataLoading] = useState<boolean>(true);

  const [activePlayerSession, setActivePlayerSession] = useState<WorkoutSession | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>(() =>
    resolveThemeMode(DEFAULT_USER_SETTINGS.theme)
  );

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  // Listen to Firebase Auth state if configured
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return;
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  const repository: WorkoutRepository = useMemo(() => {
    if (isFirebaseConfigured && db && user) {
      return new FirestoreWorkoutRepository(db, user.uid);
    }
    return new LocalWorkoutRepository();
  }, [user]);

  const storageMode: 'cloud' | 'local' = isFirebaseConfigured && db && user ? 'cloud' : 'local';

  // Load all user data whenever repository changes (guest <-> signed-in)
  const reloadData = useCallback(async () => {
    setDataLoading(true);
    try {
      const [ex, se, ro, st] = await Promise.all([
        repository.getExercises(),
        repository.getSessions(),
        repository.getRoutines(),
        repository.getSettings(),
      ]);
      setExercises(ex);
      setSessions(se);
      setRoutines(ro);
      setSettings(st);
    } catch (err) {
      console.error('Failed to load workout data:', err);
      showToast('Không thể tải dữ liệu. Vui lòng thử lại.');
    } finally {
      setDataLoading(false);
    }
  }, [repository, showToast]);

  useEffect(() => {
    if (authLoading) return;
    reloadData();
  }, [authLoading, reloadData]);

  // Sync theme to document attribute & listen to OS theme changes
  useEffect(() => {
    const apply = () => {
      const mode = resolveThemeMode(settings.theme);
      setResolvedTheme(mode);
      document.documentElement.setAttribute('data-theme', mode);
      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) {
        metaTheme.setAttribute('content', mode === 'dark' ? '#16191e' : '#f7f6f2');
      }
    };
    apply();

    if (settings.theme === 'system' && typeof window !== 'undefined') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      mq.addEventListener('change', apply);
      return () => mq.removeEventListener('change', apply);
    }
  }, [settings.theme]);

  // Keep audioEngine synced with user settings
  useEffect(() => {
    audioEngine.configure({
      voiceEnabled: settings.voiceEnabled,
      tickSoundEnabled: settings.tickSoundEnabled,
      volume: settings.volume,
    });
  }, [settings.voiceEnabled, settings.tickSoundEnabled, settings.volume]);

  const saveExercise = useCallback(
    async (exercise: Exercise) => {
      await repository.saveExercise(exercise);
      setExercises((prev) => {
        const exists = prev.some((x) => x.id === exercise.id);
        const next = exists
          ? prev.map((x) => (x.id === exercise.id ? exercise : x))
          : [exercise, ...prev];
        return next.sort((a, b) => b.updatedAt - a.updatedAt);
      });
    },
    [repository]
  );

  const deleteExercise = useCallback(
    async (id: string) => {
      await repository.deleteExercise(id);
      setExercises((prev) => prev.filter((x) => x.id !== id));
    },
    [repository]
  );

  const seedPresetExercises = useCallback(async () => {
    const existingNames = new Set(exercises.map((e) => e.name.trim().toLowerCase()));
    const now = Date.now();
    const toAdd: Exercise[] = [];

    PRESET_EXERCISES.forEach((preset, idx) => {
      if (!existingNames.has(preset.name.trim().toLowerCase())) {
        toAdd.push({
          id: createId('ex'),
          name: preset.name,
          workDuration: preset.workDuration,
          restBetweenSets: preset.restBetweenSets,
          sets: preset.sets,
          reps: preset.reps,
          category: preset.category,
          notes: preset.notes,
          illustrationId: preset.illustrationId,
          createdAt: now - idx,
          updatedAt: now - idx,
        });
      }
    });

    for (const ex of toAdd) {
      await repository.saveExercise(ex);
    }

    if (toAdd.length > 0) {
      setExercises((prev) => [...toAdd, ...prev].sort((a, b) => b.updatedAt - a.updatedAt));
      showToast(`Đã thêm ${toAdd.length} bài tập mẫu tại nhà.`);
    } else {
      showToast('Các bài tập mẫu đã có sẵn trong danh sách.');
    }
    return toAdd.length;
  }, [exercises, repository, showToast]);

  const saveSession = useCallback(
    async (session: WorkoutSession) => {
      await repository.saveSession(session);
      setSessions((prev) => {
        const exists = prev.some((x) => x.id === session.id);
        const next = exists
          ? prev.map((x) => (x.id === session.id ? session : x))
          : [session, ...prev];
        return next.sort((a, b) => b.createdAt - a.createdAt);
      });
    },
    [repository]
  );

  const deleteSession = useCallback(
    async (id: string) => {
      await repository.deleteSession(id);
      setSessions((prev) => prev.filter((x) => x.id !== id));
    },
    [repository]
  );

  const saveRoutine = useCallback(
    async (routine: WorkoutRoutine) => {
      await repository.saveRoutine(routine);
      setRoutines((prev) => {
        const exists = prev.some((x) => x.id === routine.id);
        const next = exists
          ? prev.map((x) => (x.id === routine.id ? routine : x))
          : [routine, ...prev];
        return next.sort((a, b) => b.createdAt - a.createdAt);
      });
    },
    [repository]
  );

  const deleteRoutine = useCallback(
    async (id: string) => {
      await repository.deleteRoutine(id);
      setRoutines((prev) => prev.filter((x) => x.id !== id));
    },
    [repository]
  );

  const updateSettings = useCallback(
    async (partial: Partial<UserSettings>) => {
      const next = { ...settings, ...partial };
      setSettings(next);
      await repository.saveSettings(next);
    },
    [repository, settings]
  );

  const toggleQuickTheme = useCallback(() => {
    const nextTheme: ThemePreference = resolvedTheme === 'dark' ? 'light' : 'dark';
    updateSettings({ theme: nextTheme });
  }, [resolvedTheme, updateSettings]);

  const signInWithGoogle = useCallback(async () => {
    if (!auth || !googleProvider) throw new Error('Firebase chưa được cấu hình');
    await signInWithPopup(auth, googleProvider);
    setAuthModalOpen(false);
    showToast('Đăng nhập Google thành công!');
  }, [showToast]);

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      if (!auth) throw new Error('Firebase chưa được cấu hình');
      await signInWithEmailAndPassword(auth, email, password);
      setAuthModalOpen(false);
      showToast('Đăng nhập thành công!');
    },
    [showToast]
  );

  const signUpWithEmail = useCallback(
    async (email: string, password: string) => {
      if (!auth) throw new Error('Firebase chưa được cấu hình');
      await createUserWithEmailAndPassword(auth, email, password);
      setAuthModalOpen(false);
      showToast('Tạo tài khoản thành công!');
    },
    [showToast]
  );

  const logout = useCallback(async () => {
    if (!auth) return;
    await signOut(auth);
    showToast('Đã đăng xuất khỏi tài khoản Firebase.');
  }, [showToast]);

  const syncLocalToCloud = useCallback(async () => {
    if (!db || !user) return;
    const counts = await syncLocalDataToFirestore(db, user.uid);
    await reloadData();
    showToast(
      `Đã đồng bộ ${counts.exercises} bài tập và ${counts.sessions} buổi tập lên Firestore.`
    );
  }, [reloadData, showToast, user]);

  const value: AppContextValue = {
    activeTab,
    setActiveTab,
    user,
    authLoading,
    firebaseReady: isFirebaseConfigured,
    storageMode,
    exercises,
    sessions,
    routines,
    settings,
    dataLoading,
    activePlayerSession,
    startPlayer: (session) => setActivePlayerSession(session),
    closePlayer: () => setActivePlayerSession(null),
    authModalOpen,
    setAuthModalOpen,
    saveExercise,
    deleteExercise,
    seedPresetExercises,
    saveSession,
    deleteSession,
    saveRoutine,
    deleteRoutine,
    updateSettings,
    resolvedTheme,
    toggleQuickTheme,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    logout,
    syncLocalToCloud,
    toastMessage,
    showToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
