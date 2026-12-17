import type { WorkoutStep, WorkoutStepPhase } from '../types/workout';

interface AudioConfig {
  voiceEnabled: boolean;
  tickSoundEnabled: boolean;
  volume: number;
}

const COUNTDOWN_WORDS: Record<number, string> = {
  3: 'Ba',
  2: 'Hai',
  1: 'Một',
};

/**
 * Hybrid Audio Engine combining Vietnamese Speech Synthesis (primary voice coaching)
 * with Web Audio API synthesized ticks & chimes (zero external file dependency).
 */
class WorkoutAudioEngine {
  private ctx: AudioContext | null = null;
  private config: AudioConfig = {
    voiceEnabled: true,
    tickSoundEnabled: true,
    volume: 0.85,
  };
  private cachedVoice: SpeechSynthesisVoice | null = null;

  configure(partial: Partial<AudioConfig>): void {
    this.config = { ...this.config, ...partial };
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private resolveVietnameseVoice(): SpeechSynthesisVoice | null {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return this.cachedVoice;

    const exactVi = voices.find((v) => v.lang.toLowerCase() === 'vi-vn');
    const anyVi = voices.find((v) => v.lang.toLowerCase().startsWith('vi'));
    this.cachedVoice = exactVi ?? anyVi ?? null;
    return this.cachedVoice;
  }

  /**
   * Must be called inside a user gesture (e.g., clicking "Bắt đầu")
   * to unlock AudioContext and prime SpeechSynthesis on mobile browsers.
   */
  unlock(): void {
    this.ensureContext();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        this.resolveVietnameseVoice();
      };
    }
  }

  stopSpeech(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }

  speak(text: string, interrupt = true): void {
    if (!this.config.voiceEnabled) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      if (interrupt) {
        window.speechSynthesis.cancel();
      }
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'vi-VN';
      const voice = this.resolveVietnameseVoice();
      if (voice) {
        utterance.voice = voice;
      }
      utterance.rate = 1.05;
      utterance.pitch = 1.0;
      utterance.volume = Math.max(0, Math.min(1, this.config.volume));
      window.speechSynthesis.speak(utterance);
    } catch {
      // SpeechSynthesis unavailable or blocked
    }
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType = 'sine',
    gainScale = 0.25,
    delaySec = 0
  ): void {
    if (this.config.volume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    const peak = Math.max(0.001, gainScale * this.config.volume);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  /**
   * Tiếng đếm ngược từng giây:
   * - Giây thường (> 3): tiếng tíc rõ ràng (tông cao hơn khi tập, dịu hơn khi nghỉ)
   * - 3 giây cuối (3, 2, 1): tiếng bíp nhấn mạnh + giọng đọc "Ba, Hai, Một"
   */
  playSecondCountdown(remainingSeconds: number, phase: WorkoutStepPhase): void {
    if (remainingSeconds <= 0) return;

    if (remainingSeconds <= 3) {
      if (this.config.tickSoundEnabled) {
        const pitch = remainingSeconds === 1 ? 1174.66 : remainingSeconds === 2 ? 987.77 : 880;
        this.playTone(pitch, 0.14, 'triangle', 0.34);
      }
      const word = COUNTDOWN_WORDS[remainingSeconds];
      if (word) {
        this.speak(word, true);
      }
      return;
    }

    if (!this.config.tickSoundEnabled) return;
    if (phase === 'WORK') {
      // Crisp athletic tick during work
      this.playTone(760, 0.045, 'triangle', 0.16);
    } else {
      // Softer lower tick during rest / ready
      this.playTone(500, 0.045, 'sine', 0.12);
    }
  }

  /**
   * Thông báo chuyển sang một bước mới trong buổi tập (âm thanh + giọng đọc).
   */
  announceStepStart(step: WorkoutStep): void {
    if (step.phase === 'GET_READY') {
      if (this.config.tickSoundEnabled) {
        this.playTone(523.25, 0.12, 'sine', 0.25, 0);
        this.playTone(659.25, 0.14, 'sine', 0.28, 0.12);
      }
      this.speak(`Chuẩn bị bài đầu tiên: ${step.exerciseName}`, true);
      return;
    }

    if (step.phase === 'WORK') {
      if (this.config.tickSoundEnabled) {
        // Energetic rising chime
        this.playTone(587.33, 0.11, 'triangle', 0.3, 0);
        this.playTone(880, 0.22, 'triangle', 0.35, 0.11);
      }
      if (step.setNumber === 1) {
        const repPart = step.reps > 0 ? `, ${step.reps} lần` : '';
        this.speak(`Bắt đầu ${step.exerciseName}, hiệp 1${repPart}`, true);
      } else {
        this.speak(`Hiệp ${step.setNumber}, bắt đầu!`, true);
      }
      return;
    }

    if (step.phase === 'REST_SET') {
      if (this.config.tickSoundEnabled) {
        // Calm descending double tone
        this.playTone(659.25, 0.14, 'sine', 0.26, 0);
        this.playTone(493.88, 0.24, 'sine', 0.26, 0.14);
      }
      this.speak(`Nghỉ ngơi ${step.duration} giây`, true);
      return;
    }

    if (step.phase === 'REST_EXERCISE') {
      if (this.config.tickSoundEnabled) {
        // Exercise complete transition chime
        this.playTone(523.25, 0.12, 'sine', 0.26, 0);
        this.playTone(659.25, 0.12, 'sine', 0.26, 0.12);
        this.playTone(783.99, 0.24, 'sine', 0.28, 0.24);
      }
      const nextText = step.nextExerciseName ? `. Tiếp theo: ${step.nextExerciseName}` : '';
      this.speak(`Xong ${step.exerciseName}. Nghỉ chuyển bài ${step.duration} giây${nextText}`, true);
    }
  }

  announceWorkoutCompleted(): void {
    if (this.config.tickSoundEnabled) {
      // Celebratory 4-note fanfare
      this.playTone(523.25, 0.14, 'triangle', 0.3, 0);
      this.playTone(659.25, 0.14, 'triangle', 0.3, 0.13);
      this.playTone(783.99, 0.16, 'triangle', 0.32, 0.26);
      this.playTone(1046.5, 0.42, 'triangle', 0.36, 0.41);
    }
    this.speak('Chúc mừng bạn đã hoàn thành xuất sắc buổi tập hôm nay!', true);
  }

  testAudio(): void {
    this.unlock();
    this.playTone(587.33, 0.11, 'triangle', 0.28, 0);
    this.playTone(880, 0.2, 'triangle', 0.32, 0.12);
    this.speak('Âm thanh và giọng đọc đã sẵn sàng. Ba, hai, một, bắt đầu!', true);
  }
}

export const audioEngine = new WorkoutAudioEngine();
