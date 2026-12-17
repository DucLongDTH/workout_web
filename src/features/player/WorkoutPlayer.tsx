import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  ChevronLeft,
  Clock,
  Layers,
  Pause,
  Play,
  Plus,
  SkipBack,
  SkipForward,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { ExerciseIllustration } from '../../components/ExerciseIllustration';
import { useApp } from '../../context/AppContext';
import { audioEngine } from '../../services/audioEngine';
import type { WorkoutSession, WorkoutStep } from '../../types/workout';
import { EXERCISE_RIGS, resolveExerciseIllustration } from '../../utils/exerciseIllustrations';
import {
  buildWorkoutTimeline,
  calculateSessionSummary,
  formatClock,
  formatDurationVietnamese,
} from '../../utils/workoutEngine';

interface WorkoutPlayerProps {
  session: WorkoutSession;
  onClose: () => void;
}

type PlayerStage = 'pre' | 'running' | 'completed';

const RING_RADIUS = 138;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export const WorkoutPlayer: React.FC<WorkoutPlayerProps> = ({ session, onClose }) => {
  const { settings, updateSettings, saveSession, setActiveTab, showToast } = useApp();

  const [stage, setStage] = useState<PlayerStage>('pre');
  const [restBetweenExercises, setRestBetweenExercises] = useState(session.restBetweenExercises);
  const [stepIndex, setStepIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [animSpeed, setAnimSpeed] = useState<1 | 0.65>(1);

  const [stepDurationMs, setStepDurationMs] = useState(1000);
  const [remainingMs, setRemainingMs] = useState(1000);
  const [completedSets, setCompletedSets] = useState(0);
  const [completedReps, setCompletedReps] = useState(0);
  const [actualElapsedSeconds, setActualElapsedSeconds] = useState(0);

  const startedAtRef = useRef<number | null>(null);
  const stepEndTimeRef = useRef<number>(0);
  const lastTickSecondRef = useRef<number>(-1);
  const lastElapsedTickRef = useRef<number>(0);
  const savedCompletionRef = useRef<boolean>(false);
  const completedSetsRef = useRef(0);
  const completedRepsRef = useRef(0);
  const actualElapsedRef = useRef(0);

  // Sync refs for async handlers without mutating refs during render
  useEffect(() => {
    completedSetsRef.current = completedSets;
    completedRepsRef.current = completedReps;
    actualElapsedRef.current = actualElapsedSeconds;
  }, [completedSets, completedReps, actualElapsedSeconds]);

  const summary = useMemo(
    () => calculateSessionSummary(session.items, restBetweenExercises, 0),
    [session.items, restBetweenExercises]
  );

  const timeline: WorkoutStep[] = useMemo(
    () => buildWorkoutTimeline(session.items, restBetweenExercises, settings.getReadyDuration),
    [session.items, restBetweenExercises, settings.getReadyDuration]
  );

  const currentStep = timeline[stepIndex] ?? null;

  // Screen Wake Lock while actively running & unpaused
  useEffect(() => {
    if (stage !== 'running' || isPaused) return;
    let sentinel: { release: () => Promise<void> } | null = null;
    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
    };
    if (nav.wakeLock) {
      nav.wakeLock
        .request('screen')
        .then((s) => {
          sentinel = s;
        })
        .catch(() => {});
    }
    return () => {
      if (sentinel) {
        sentinel.release().catch(() => {});
      }
    };
  }, [stage, isPaused]);

  // Stop speech when unmounting
  useEffect(() => {
    return () => {
      audioEngine.stopSpeech();
    };
  }, []);

  const persistWorkoutResult = useCallback(
    async (status: 'completed' | 'partial') => {
      if (savedCompletionRef.current) return;
      savedCompletionRef.current = true;
      const now = Date.now();
      const updated: WorkoutSession = {
        ...session,
        restBetweenExercises,
        estimatedDuration: summary.totalDurationSeconds,
        totalExercises: summary.totalExercises,
        totalSets: summary.totalSets,
        totalReps: summary.totalReps,
        status,
        actualDuration: Math.max(1, Math.round(actualElapsedRef.current)),
        completedSets:
          status === 'completed' ? summary.totalSets : Math.min(summary.totalSets, completedSetsRef.current),
        completedReps:
          status === 'completed' ? summary.totalReps : Math.min(summary.totalReps, completedRepsRef.current),
        startedAt: startedAtRef.current ?? now,
        completedAt: now,
      };
      await saveSession(updated);
    },
    [restBetweenExercises, saveSession, session, summary]
  );

  const enterStep = useCallback(
    (index: number) => {
      if (index >= timeline.length) {
        setStage('completed');
        setIsPaused(false);
        audioEngine.announceWorkoutCompleted();
        persistWorkoutResult('completed');
        return;
      }

      const step = timeline[index];
      const durMs = Math.max(1, step.duration) * 1000;
      const now = Date.now();

      setStepIndex(index);
      setStepDurationMs(durMs);
      setRemainingMs(durMs);
      stepEndTimeRef.current = now + durMs;
      lastTickSecondRef.current = step.duration;
      lastElapsedTickRef.current = now;

      audioEngine.announceStepStart(step);
    },
    [persistWorkoutResult, timeline]
  );

  const handleStartWorkout = () => {
    if (timeline.length === 0) return;
    audioEngine.unlock();
    startedAtRef.current = Date.now();
    savedCompletionRef.current = false;
    setCompletedSets(0);
    setCompletedReps(0);
    setActualElapsedSeconds(0);
    setIsPaused(false);
    setStage('running');
    enterStep(0);
  };

  // High-precision drift-free countdown loop
  useEffect(() => {
    if (stage !== 'running' || isPaused || !currentStep) return;

    const interval = window.setInterval(() => {
      const now = Date.now();
      const deltaElapsed = (now - lastElapsedTickRef.current) / 1000;
      lastElapsedTickRef.current = now;

      if (currentStep.phase !== 'GET_READY' && deltaElapsed > 0 && deltaElapsed < 5) {
        setActualElapsedSeconds((prev) => prev + deltaElapsed);
      }

      const leftMs = Math.max(0, stepEndTimeRef.current - now);
      setRemainingMs(leftMs);

      const leftSec = Math.ceil(leftMs / 1000);
      if (leftSec > 0 && leftSec < lastTickSecondRef.current) {
        lastTickSecondRef.current = leftSec;
        audioEngine.playSecondCountdown(leftSec, currentStep.phase);
      }

      if (leftMs <= 0) {
        if (currentStep.phase === 'WORK') {
          setCompletedSets((prev) => prev + 1);
          setCompletedReps((prev) => prev + currentStep.reps);
        }
        enterStep(stepIndex + 1);
      }
    }, 100);

    return () => window.clearInterval(interval);
  }, [stage, isPaused, currentStep, stepIndex, enterStep]);

  const handleTogglePause = useCallback(() => {
    if (stage !== 'running') return;
    setIsPaused((prev) => {
      if (!prev) {
        audioEngine.stopSpeech();
        return true;
      } else {
        const now = Date.now();
        stepEndTimeRef.current = now + remainingMs;
        lastElapsedTickRef.current = now;
        return false;
      }
    });
  }, [remainingMs, stage]);

  const handleSkipNext = useCallback(() => {
    if (stage !== 'running') return;
    audioEngine.stopSpeech();
    setIsPaused(false);
    enterStep(stepIndex + 1);
  }, [enterStep, stage, stepIndex]);

  const handleSkipPrev = useCallback(() => {
    if (stage !== 'running') return;
    audioEngine.stopSpeech();
    setIsPaused(false);
    enterStep(Math.max(0, stepIndex - 1));
  }, [enterStep, stage, stepIndex]);

  const handleExtend10s = () => {
    if (stage !== 'running') return;
    setRemainingMs((prev) => prev + 10000);
    setStepDurationMs((prev) => prev + 10000);
    stepEndTimeRef.current += 10000;
    lastTickSecondRef.current = Math.ceil((remainingMs + 10000) / 1000);
  };

  const handleEarlyExit = async () => {
    if (stage !== 'running') {
      audioEngine.stopSpeech();
      onClose();
      return;
    }

    const wasPaused = isPaused;
    if (!wasPaused) setIsPaused(true);
    audioEngine.stopSpeech();

    if (completedSetsRef.current > 0 || actualElapsedRef.current >= 10) {
      const savePartial = window.confirm(
        'Bạn muốn dừng buổi tập sớm? Chọn OK để LƯU tiến độ đã tập vào lịch sử, hoặc Hủy để tiếp tục tập.'
      );
      if (savePartial) {
        await persistWorkoutResult('partial');
        showToast('Đã lưu tiến độ buổi tập vào lịch sử.');
        onClose();
      } else if (!wasPaused) {
        const now = Date.now();
        stepEndTimeRef.current = now + remainingMs;
        lastElapsedTickRef.current = now;
        setIsPaused(false);
      }
    } else {
      const confirmLeave = window.confirm('Thoát khỏi màn hình tập luyện hiện tại?');
      if (confirmLeave) {
        onClose();
      } else if (!wasPaused) {
        const now = Date.now();
        stepEndTimeRef.current = now + remainingMs;
        lastElapsedTickRef.current = now;
        setIsPaused(false);
      }
    }
  };

  // Keyboard shortcuts during running stage
  useEffect(() => {
    if (stage !== 'running') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        handleTogglePause();
      } else if (e.code === 'ArrowRight') {
        handleSkipNext();
      } else if (e.code === 'ArrowLeft') {
        handleSkipPrev();
      } else if (e.key.toLowerCase() === 'm') {
        const nextMuted = settings.voiceEnabled || settings.tickSoundEnabled;
        updateSettings({ voiceEnabled: !nextMuted, tickSoundEnabled: !nextMuted });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    stage,
    handleTogglePause,
    handleSkipNext,
    handleSkipPrev,
    settings.voiceEnabled,
    settings.tickSoundEnabled,
    updateSettings,
  ]);

  const phaseClass =
    stage === 'completed'
      ? 'phase-done'
      : !currentStep || stage === 'pre'
        ? 'phase-work'
        : currentStep.phase === 'WORK'
          ? 'phase-work'
          : currentStep.phase === 'REST_SET'
            ? 'phase-rest-set'
            : currentStep.phase === 'REST_EXERCISE'
              ? 'phase-rest-ex'
              : 'phase-ready';

  const phaseLabel = !currentStep
    ? ''
    : currentStep.phase === 'GET_READY'
      ? 'CHUẨN BỊ'
      : currentStep.phase === 'WORK'
        ? 'ĐANG TẬP'
        : currentStep.phase === 'REST_SET'
          ? 'NGHỈ GIỮA SET'
          : 'NGHỈ CHUYỂN BÀI';

  const displaySeconds = Math.ceil(remainingMs / 1000);
  const progressRatio = stepDurationMs > 0 ? Math.max(0, Math.min(1, remainingMs / stepDurationMs)) : 0;
  const ringOffset = RING_CIRCUMFERENCE * (1 - progressRatio);
  const overallProgress =
    stage === 'completed'
      ? 100
      : timeline.length > 0
        ? Math.round((stepIndex / timeline.length) * 100)
        : 0;

  const isAnyAudioOn = settings.voiceEnabled || settings.tickSoundEnabled;

  return (
    <div className={`player-overlay ${phaseClass}`} role="dialog" aria-modal="true" aria-label="Trình tập luyện">
      {/* Top Bar */}
      <header className="player-topbar">
        <button
          id="player-close-btn"
          type="button"
          className="btn btn-ghost"
          onClick={handleEarlyExit}
        >
          <ChevronLeft size={19} />
          <span>{stage === 'running' ? 'Dừng' : 'Quay lại'}</span>
        </button>

        <div style={{ textAlign: 'center', minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: '0.96rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {session.name}
          </div>
          {stage === 'running' && currentStep && (
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Bài {currentStep.exerciseIndex + 1}/{currentStep.totalExercises} • Bước {stepIndex + 1}/{timeline.length}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            type="button"
            className="btn btn-subtle btn-sm"
            onClick={() => updateSettings({ voiceEnabled: !settings.voiceEnabled })}
            title="Bật/Tắt giọng đọc tiếng Việt"
          >
            {settings.voiceEnabled ? 'Giọng đọc: Bật' : 'Giọng đọc: Tắt'}
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-icon"
            onClick={() =>
              updateSettings({
                voiceEnabled: !isAnyAudioOn,
                tickSoundEnabled: !isAnyAudioOn,
              })
            }
            aria-label={isAnyAudioOn ? 'Tắt toàn bộ âm thanh' : 'Bật âm thanh'}
            title={isAnyAudioOn ? 'Tắt âm thanh (M)' : 'Bật âm thanh (M)'}
          >
            {isAnyAudioOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
        </div>
      </header>

      {/* Overall Session Progress Bar */}
      <div className="player-progress-track">
        <div className="player-progress-fill" style={{ width: `${overallProgress}%` }} />
      </div>

      {/* STAGE 1: PRE-WORKOUT SUMMARY */}
      {stage === 'pre' && (
        <div className="player-stage" style={{ justifyContent: 'flex-start', paddingTop: 28 }}>
          <div style={{ textAlign: 'center', maxWidth: 560 }}>
            <span className="badge badge-work" style={{ marginBottom: 10 }}>
              Sẵn sàng bắt đầu
            </span>
            <h1 className="page-title" style={{ marginBottom: 6 }}>
              {session.name}
            </h1>
            <p className="page-subtitle" style={{ margin: 0 }}>
              Kiểm tra tổng thời gian và danh sách bài tập trước khi bấm bắt đầu.
            </p>
          </div>

          <div className="kpi-grid" style={{ width: '100%' }}>
            <div className="kpi-card">
              <div className="kpi-label">
                <span>Tổng bài tập</span>
                <Layers size={16} />
              </div>
              <div className="kpi-value">{summary.totalExercises}</div>
              <div className="kpi-sub">{summary.totalSets} set tổng cộng</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">
                <span>Tổng thời gian</span>
                <Clock size={16} />
              </div>
              <div className="kpi-value" style={{ color: 'var(--accent-primary)' }}>
                {formatClock(summary.totalDurationSeconds)}
              </div>
              <div className="kpi-sub">{formatDurationVietnamese(summary.totalDurationSeconds)}</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">
                <span>Tổng Rep mục tiêu</span>
              </div>
              <div className="kpi-value">{summary.totalReps}</div>
              <div className="kpi-sub">
                Tập {formatDurationVietnamese(summary.totalWorkSeconds)}
              </div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">
                <span>Nghỉ chuyển bài</span>
              </div>
              <div className="stepper-input" style={{ marginTop: 2 }}>
                <button
                  type="button"
                  className="stepper-btn"
                  style={{ height: 34, width: 32 }}
                  onClick={() => setRestBetweenExercises((v) => Math.max(0, v - 5))}
                >
                  −
                </button>
                <input
                  className="input"
                  style={{ padding: '5px 4px', fontSize: '0.94rem' }}
                  type="number"
                  min={0}
                  max={300}
                  value={restBetweenExercises}
                  onChange={(e) => setRestBetweenExercises(Math.max(0, Number(e.target.value) || 0))}
                />
                <button
                  type="button"
                  className="stepper-btn"
                  style={{ height: 34, width: 32 }}
                  onClick={() => setRestBetweenExercises((v) => Math.min(300, v + 5))}
                >
                  +
                </button>
              </div>
              <div className="kpi-sub">Tổng nghỉ {formatDurationVietnamese(summary.totalRestSeconds)}</div>
            </div>
          </div>

          {/* Exercise Timeline Preview */}
          <div className="card" style={{ width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <strong>Thứ tự bài tập ({session.items.length} bài)</strong>
              <button
                type="button"
                className="btn btn-subtle btn-sm"
                onClick={() => audioEngine.testAudio()}
              >
                <Volume2 size={15} />
                <span>Thử giọng đọc & tiếng đếm</span>
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {session.items.map((item, idx) => (
                <div
                  key={item.uid}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    padding: '10px 14px',
                    borderRadius: 12,
                    background: 'var(--bg-surface-subtle)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                    <span className="badge badge-work">{idx + 1}</span>
                    <div className="exercise-thumb">
                      <ExerciseIllustration
                        name={item.name}
                        category={item.category}
                        illustrationId={item.illustrationId}
                        size="sm"
                      />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{item.name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {item.sets} set × {item.reps} rep
                      </div>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: '0.84rem', flexShrink: 0 }}>
                    <div style={{ color: 'var(--accent-primary)', fontWeight: 700 }}>{item.workDuration}s tập</div>
                    <div style={{ color: 'var(--accent-rest-set)', fontSize: '0.78rem' }}>
                      {item.restBetweenSets}s nghỉ set
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="player-controls" style={{ width: '100%', paddingBottom: 16 }}>
            <button
              id="start-workout-btn"
              type="button"
              className="player-main-btn"
              style={{ minWidth: 260, height: 62, fontSize: '1.14rem' }}
              onClick={handleStartWorkout}
            >
              <Play size={22} fill="currentColor" />
              <span>BẮT ĐẦU TẬP</span>
            </button>
          </div>
        </div>
      )}

      {/* STAGE 2: ACTIVE COUNTDOWN (2-Column Illustration + Timer) */}
      {stage === 'running' && currentStep && (() => {
        const isPreviewNext =
          currentStep.phase === 'REST_EXERCISE' && Boolean(currentStep.nextExerciseName);
        const visualName = isPreviewNext
          ? currentStep.nextExerciseName!
          : currentStep.exerciseName;
        const visualCategory = isPreviewNext ? currentStep.nextCategory : currentStep.category;
        const visualIllustrationId = isPreviewNext
          ? currentStep.nextIllustrationId
          : currentStep.illustrationId;
        const visualNotes = isPreviewNext ? currentStep.nextNotes : currentStep.notes;
        const resolvedRig =
          EXERCISE_RIGS[
            resolveExerciseIllustration({
              name: visualName,
              category: visualCategory,
              illustrationId: visualIllustrationId,
            })
          ];
        const visualTip = visualNotes || resolvedRig.defaultTip;
        const visualBadge = isPreviewNext
          ? 'Xem trước bài tiếp theo'
          : currentStep.phase === 'GET_READY'
            ? 'Chuẩn bị tư thế'
            : currentStep.phase === 'REST_SET'
              ? `Chuẩn bị Set ${currentStep.nextSetNumber}`
              : 'Minh họa động tác';

        return (
          <div className="player-active-stage">
            <div className="player-active-grid">
              {/* Left Column: Animated Exercise Illustration + Technique Tip */}
              <section className="player-visual-card" aria-label="Hình ảnh minh họa động tác">
                <div className="player-visual-header">
                  <span className="badge badge-neutral" id="player-visual-badge">
                    {visualBadge}
                  </span>
                  <button
                    id="player-speed-btn"
                    type="button"
                    className="btn btn-subtle btn-sm"
                    onClick={() => setAnimSpeed((s) => (s === 1 ? 0.65 : 1))}
                    title="Đổi tốc độ hình minh họa"
                  >
                    Tốc độ: {animSpeed === 1 ? '1x' : '0.65x'}
                  </button>
                </div>

                <div className="player-visual-stage">
                  <ExerciseIllustration
                    name={visualName}
                    category={visualCategory}
                    illustrationId={visualIllustrationId}
                    animated
                    paused={isPaused}
                    speed={animSpeed}
                    size="lg"
                  />
                </div>

                <div>
                  <div
                    id="player-visual-title"
                    style={{
                      fontWeight: 700,
                      fontSize: '0.94rem',
                      marginBottom: 6,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                    }}
                  >
                    <span>{visualName}</span>
                    {visualCategory && (
                      <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                        {visualCategory}
                      </span>
                    )}
                  </div>
                  <p className="player-visual-tip">{visualTip}</p>
                </div>
              </section>

              {/* Right Column: Phase, Big Countdown Ring & Tactile Controls */}
              <section className="player-timer-col">
                <div className="phase-banner" id="player-phase-banner">
                  <span>{phaseLabel}</span>
                  {isPaused && <span>• TẠM DỪNG</span>}
                </div>

                <h1 className="player-exercise-name" id="player-exercise-name">
                  {currentStep.phase === 'REST_EXERCISE'
                    ? 'Nghỉ chuyển bài'
                    : currentStep.exerciseName}
                </h1>

                <div className="player-set-rep">
                  {currentStep.phase === 'GET_READY' ? (
                    <span>Vào vị trí — Bắt đầu sau vài giây</span>
                  ) : currentStep.phase === 'WORK' ? (
                    <>
                      <span className="badge badge-work" style={{ fontSize: '0.94rem', padding: '6px 14px' }}>
                        Set {currentStep.setNumber} / {currentStep.totalSets}
                      </span>
                      {currentStep.reps > 0 && (
                        <span className="badge badge-neutral" style={{ fontSize: '0.94rem', padding: '6px 14px' }}>
                          Mục tiêu: {currentStep.reps} reps
                        </span>
                      )}
                    </>
                  ) : currentStep.phase === 'REST_SET' ? (
                    <span>
                      Hít thở sâu — Sắp vào Set {currentStep.nextSetNumber} / {currentStep.totalSets}
                    </span>
                  ) : (
                    <span>
                      Xong {currentStep.exerciseName} — Sắp tới: <strong>{currentStep.nextExerciseName}</strong>
                    </span>
                  )}
                </div>

                {/* Big Countdown Ring */}
                <div className="timer-ring-wrap">
                  <svg className="timer-ring-svg" viewBox="0 0 300 300" aria-hidden="true">
                    <circle className="timer-ring-bg" cx="150" cy="150" r={RING_RADIUS} />
                    <circle
                      className="timer-ring-progress"
                      cx="150"
                      cy="150"
                      r={RING_RADIUS}
                      strokeDasharray={RING_CIRCUMFERENCE}
                      strokeDashoffset={ringOffset}
                    />
                  </svg>
                  <div className="timer-digits-overlay">
                    <div
                      id="player-countdown-digits"
                      className={`timer-digits ${displaySeconds <= 3 && !isPaused ? 'countdown-urgent' : ''}`}
                    >
                      {displaySeconds >= 60 ? formatClock(displaySeconds) : displaySeconds}
                    </div>
                    <div className="timer-sub-label">
                      {displaySeconds >= 60 ? 'phút : giây' : 'giây còn lại'}
                    </div>
                  </div>
                </div>

                {/* Next Up Preview */}
                <div className="next-up-card">
                  <div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
                      Tiếp theo
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem', marginTop: 2 }}>
                      {currentStep.nextExerciseName
                        ? `${currentStep.nextExerciseName} — Set ${currentStep.nextSetNumber}`
                        : 'Hoàn thành buổi tập!'}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', fontSize: '0.82rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                    <div>Đã tập: {formatClock(actualElapsedSeconds)}</div>
                    <div>
                      Set: {completedSets}/{summary.totalSets}
                    </div>
                  </div>
                </div>

                {/* Tactile Controls */}
                <div className="player-controls">
                  <button
                    type="button"
                    className="player-ctrl-btn"
                    onClick={handleSkipPrev}
                    disabled={stepIndex === 0}
                    title="Bước trước (←)"
                  >
                    <SkipBack size={19} />
                  </button>

                  <button
                    id="player-pause-btn"
                    type="button"
                    className="player-main-btn"
                    onClick={handleTogglePause}
                  >
                    {isPaused ? <Play size={22} fill="currentColor" /> : <Pause size={22} fill="currentColor" />}
                    <span>{isPaused ? 'Tiếp tục' : 'Tạm dừng'}</span>
                  </button>

                  <button
                    id="player-skip-btn"
                    type="button"
                    className="player-ctrl-btn"
                    onClick={handleSkipNext}
                    title="Bỏ qua bước này (→)"
                  >
                    <SkipForward size={19} />
                  </button>

                  {(currentStep.phase === 'REST_SET' || currentStep.phase === 'REST_EXERCISE') && (
                    <button
                      type="button"
                      className="player-ctrl-btn"
                      onClick={handleExtend10s}
                    >
                      <Plus size={16} />
                      <span>10s</span>
                    </button>
                  )}
                </div>
              </section>
            </div>
          </div>
        );
      })()}

      {/* STAGE 3: COMPLETED CELEBRATION */}
      {stage === 'completed' && (
        <div className="player-stage" style={{ textAlign: 'center' }}>
          <div
            style={{
              width: 82,
              height: 82,
              borderRadius: '50%',
              background: 'var(--accent-success-soft)',
              color: 'var(--accent-success)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Trophy size={42} />
          </div>

          <div>
            <span className="badge badge-success" style={{ marginBottom: 10 }}>
              <CheckCircle2 size={14} />
              Đã lưu vào lịch sử
            </span>
            <h1 className="page-title" style={{ marginBottom: 8 }}>
              Hoàn thành buổi tập!
            </h1>
            <p className="page-subtitle" style={{ margin: 0 }}>
              Tuyệt vời! Bạn đã hoàn thành trọn vẹn <strong>{session.name}</strong>.
            </p>
          </div>

          <div className="kpi-grid" style={{ width: '100%', maxWidth: 680 }}>
            <div className="kpi-card">
              <div className="kpi-label">Thời gian thực tế</div>
              <div className="kpi-value" style={{ color: 'var(--accent-success)' }}>
                {formatDurationVietnamese(actualElapsedSeconds || summary.totalDurationSeconds)}
              </div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Bài tập</div>
              <div className="kpi-value">{summary.totalExercises}</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Set hoàn thành</div>
              <div className="kpi-value">{summary.totalSets}</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Tổng Rep</div>
              <div className="kpi-value">{summary.totalReps}</div>
            </div>
          </div>

          <div className="player-controls" style={{ marginTop: 8 }}>
            <button
              type="button"
              className="btn btn-secondary btn-lg"
              onClick={onClose}
            >
              <X size={18} />
              <span>Quay lại Buổi tập</span>
            </button>
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => {
                setActiveTab('stats');
                onClose();
              }}
            >
              <BarChart3 size={18} />
              <span>Xem thống kê</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
