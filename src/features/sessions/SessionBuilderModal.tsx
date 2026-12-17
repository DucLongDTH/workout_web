import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Bookmark,
  Play,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { Exercise, SessionExerciseItem, WorkoutSession } from '../../types/workout';
import {
  calculateSessionSummary,
  createId,
  formatDurationVietnamese,
  generateDefaultSessionName,
  toLocalDateKey,
} from '../../utils/workoutEngine';

interface SessionBuilderModalProps {
  initialSession?: WorkoutSession | null;
  onClose: () => void;
  onSaved: (session: WorkoutSession, startImmediately: boolean) => void;
}

const REST_PRESETS = [15, 30, 45, 60];

export const SessionBuilderModal: React.FC<SessionBuilderModalProps> = ({
  initialSession,
  onClose,
  onSaved,
}) => {
  const { exercises, settings, seedPresetExercises, saveSession, saveRoutine, showToast } = useApp();

  const [name, setName] = useState(initialSession?.name ?? generateDefaultSessionName());
  const [restBetweenExercises, setRestBetweenExercises] = useState(
    initialSession?.restBetweenExercises ?? settings.defaultRestBetweenExercises
  );
  const [items, setItems] = useState<SessionExerciseItem[]>(initialSession?.items ?? []);
  const [search, setSearch] = useState('');
  const [saveAsRoutine, setSaveAsRoutine] = useState(false);
  const [saving, setSaving] = useState(false);

  const filteredExercises = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return exercises;
    return exercises.filter(
      (ex) => ex.name.toLowerCase().includes(q) || ex.category.toLowerCase().includes(q)
    );
  }, [exercises, search]);

  const summary = useMemo(
    () => calculateSessionSummary(items, restBetweenExercises, 0),
    [items, restBetweenExercises]
  );

  const addExerciseToSession = (ex: Exercise) => {
    setItems((prev) => [
      ...prev,
      {
        uid: createId('item'),
        exerciseId: ex.id,
        name: ex.name,
        workDuration: ex.workDuration,
        restBetweenSets: ex.restBetweenSets,
        sets: ex.sets,
        reps: ex.reps,
        category: ex.category,
        notes: ex.notes,
        illustrationId: ex.illustrationId,
      },
    ]);
  };

  const removeItem = (uid: string) => {
    setItems((prev) => prev.filter((item) => item.uid !== uid));
  };

  const moveItem = (index: number, delta: -1 | 1) => {
    setItems((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  };

  const updateItemField = (
    uid: string,
    field: 'sets' | 'reps' | 'workDuration' | 'restBetweenSets',
    value: number
  ) => {
    const min = field === 'sets' ? 1 : field === 'workDuration' ? 5 : 0;
    setItems((prev) =>
      prev.map((item) => (item.uid === uid ? { ...item, [field]: Math.max(min, value) } : item))
    );
  };

  const handleSave = async (startImmediately: boolean) => {
    if (items.length === 0) {
      showToast('Hãy chọn ít nhất 1 bài tập cho buổi tập.');
      return;
    }

    setSaving(true);
    try {
      const now = Date.now();
      const sessionName = name.trim() || generateDefaultSessionName();
      const session: WorkoutSession = {
        id: initialSession?.id ?? createId('ses'),
        name: sessionName,
        dateKey: initialSession?.dateKey ?? toLocalDateKey(),
        status: initialSession?.status ?? 'planned',
        restBetweenExercises: Math.max(0, Math.round(restBetweenExercises)),
        estimatedDuration: summary.totalDurationSeconds,
        actualDuration: initialSession?.actualDuration ?? 0,
        totalExercises: summary.totalExercises,
        totalSets: summary.totalSets,
        completedSets: initialSession?.completedSets ?? 0,
        totalReps: summary.totalReps,
        completedReps: initialSession?.completedReps ?? 0,
        items,
        createdAt: initialSession?.createdAt ?? now,
      };

      await saveSession(session);

      if (saveAsRoutine) {
        await saveRoutine({
          id: createId('rtn'),
          name: sessionName,
          restBetweenExercises: session.restBetweenExercises,
          items,
          createdAt: now,
        });
      }

      onSaved(session, startImmediately);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="builder-title">
      <div className="modal-panel modal-lg">
        <div className="modal-header">
          <h2 id="builder-title">
            {initialSession ? 'Chỉnh sửa buổi tập' : 'Đăng ký buổi tập mới'}
          </h2>
          <button type="button" className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Đóng">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {/* Session Name & Rest Between Exercises */}
          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="session-name">Tên buổi tập</label>
              <input
                id="session-name"
                className="input"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="VD: Buổi tập sáng Toàn thân"
              />
            </div>

            <div className="field">
              <label htmlFor="session-rest-ex">Nghỉ chuyển giữa các bài (giây)</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <div className="stepper-input" style={{ width: 138 }}>
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() => setRestBetweenExercises((v) => Math.max(0, v - 5))}
                  >
                    −
                  </button>
                  <input
                    id="session-rest-ex"
                    className="input"
                    type="number"
                    min={0}
                    max={300}
                    value={restBetweenExercises}
                    onChange={(e) => setRestBetweenExercises(Math.max(0, Number(e.target.value) || 0))}
                  />
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() => setRestBetweenExercises((v) => Math.min(300, v + 5))}
                  >
                    +
                  </button>
                </div>
                <div style={{ display: 'flex', gap: 5 }}>
                  {REST_PRESETS.map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      className={`chip ${restBetweenExercises === sec ? 'active' : ''}`}
                      style={{ padding: '5px 9px', fontSize: '0.78rem' }}
                      onClick={() => setRestBetweenExercises(sec)}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Two-Column Picker & Queue */}
          <div className="builder-layout">
            {/* Left: Library */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                Chọn từ danh sách bài tập ({exercises.length})
              </div>
              <div className="search-box">
                <Search size={15} />
                <input
                  className="input"
                  type="search"
                  placeholder="Tìm nhanh bài tập..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="builder-pane">
                {exercises.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '24px 10px' }}>
                    <p style={{ margin: '0 0 12px', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                      Thư viện bài tập đang trống.
                    </p>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => seedPresetExercises()}
                    >
                      <Sparkles size={15} />
                      <span>Nạp bộ bài tập mẫu</span>
                    </button>
                  </div>
                ) : filteredExercises.length === 0 ? (
                  <p style={{ textAlign: 'center', fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                    Không tìm thấy bài tập.
                  </p>
                ) : (
                  filteredExercises.map((ex) => (
                    <div key={ex.id} className="builder-item">
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{ex.name}</div>
                        <div className="builder-item-meta">
                          {ex.sets}×{ex.reps} rep • {ex.workDuration}s tập / {ex.restBetweenSets}s nghỉ
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-subtle btn-sm"
                        onClick={() => addExerciseToSession(ex)}
                        aria-label={`Thêm ${ex.name}`}
                      >
                        <Plus size={15} />
                        <span>Thêm</span>
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Right: Selected Exercises Queue */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                Thứ tự bài tập trong buổi ({items.length} bài)
              </div>

              <div className="builder-pane" style={{ maxHeight: 412 }}>
                {items.length === 0 ? (
                  <div
                    style={{
                      textAlign: 'center',
                      padding: '44px 14px',
                      color: 'var(--text-muted)',
                      fontSize: '0.88rem',
                    }}
                  >
                    Bấm nút <strong>+ Thêm</strong> ở cột bên trái để thêm bài tập vào buổi tập.
                  </div>
                ) : (
                  items.map((item, idx) => (
                    <div
                      key={item.uid}
                      className="builder-item"
                      style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                          <span className="badge badge-work">{idx + 1}</span>
                          <strong style={{ fontSize: '0.92rem' }}>{item.name}</strong>
                        </div>
                        <div style={{ display: 'flex', gap: 2 }}>
                          <button
                            type="button"
                            className="btn btn-ghost btn-icon"
                            style={{ width: 28, height: 28 }}
                            disabled={idx === 0}
                            onClick={() => moveItem(idx, -1)}
                            title="Di chuyển lên"
                          >
                            <ArrowUp size={14} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost btn-icon"
                            style={{ width: 28, height: 28 }}
                            disabled={idx === items.length - 1}
                            onClick={() => moveItem(idx, 1)}
                            title="Di chuyển xuống"
                          >
                            <ArrowDown size={14} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger-ghost btn-icon"
                            style={{ width: 28, height: 28 }}
                            onClick={() => removeItem(item.uid)}
                            title="Xóa khỏi buổi tập"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      {/* Quick inline tweaks for this session */}
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                          gap: 6,
                          fontSize: '0.74rem',
                          color: 'var(--text-muted)',
                        }}
                      >
                        <label style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                          <span>Tập (s)</span>
                          <input
                            className="input"
                            style={{ padding: '4px 6px', fontSize: '0.82rem', fontFamily: 'var(--font-mono)' }}
                            type="number"
                            min={5}
                            value={item.workDuration}
                            onChange={(e) =>
                              updateItemField(item.uid, 'workDuration', Number(e.target.value) || 5)
                            }
                          />
                        </label>
                        <label style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                          <span>Nghỉ (s)</span>
                          <input
                            className="input"
                            style={{ padding: '4px 6px', fontSize: '0.82rem', fontFamily: 'var(--font-mono)' }}
                            type="number"
                            min={0}
                            value={item.restBetweenSets}
                            onChange={(e) =>
                              updateItemField(item.uid, 'restBetweenSets', Number(e.target.value) || 0)
                            }
                          />
                        </label>
                        <label style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                          <span>Set</span>
                          <input
                            className="input"
                            style={{ padding: '4px 6px', fontSize: '0.82rem', fontFamily: 'var(--font-mono)' }}
                            type="number"
                            min={1}
                            value={item.sets}
                            onChange={(e) =>
                              updateItemField(item.uid, 'sets', Number(e.target.value) || 1)
                            }
                          />
                        </label>
                        <label style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                          <span>Rep</span>
                          <input
                            className="input"
                            style={{ padding: '4px 6px', fontSize: '0.82rem', fontFamily: 'var(--font-mono)' }}
                            type="number"
                            min={0}
                            value={item.reps}
                            onChange={(e) =>
                              updateItemField(item.uid, 'reps', Number(e.target.value) || 0)
                            }
                          />
                        </label>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Live Summary Strip */}
          <div className="summary-strip">
            <div className="summary-stat">
              <span>Tổng bài tập</span>
              <strong>{summary.totalExercises} bài</strong>
            </div>
            <div className="summary-stat">
              <span>Tổng Set / Rep</span>
              <strong>
                {summary.totalSets} set • {summary.totalReps} rep
              </strong>
            </div>
            <div className="summary-stat">
              <span>Nghỉ chuyển bài</span>
              <strong>{restBetweenExercises}s</strong>
            </div>
            <div className="summary-stat">
              <span>Tổng thời gian dự kiến</span>
              <strong style={{ color: 'var(--accent-primary)' }}>
                {formatDurationVietnamese(summary.totalDurationSeconds)}
              </strong>
            </div>
          </div>

          {!initialSession && (
            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                fontSize: '0.86rem',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={saveAsRoutine}
                onChange={(e) => setSaveAsRoutine(e.target.checked)}
              />
              <Bookmark size={15} />
              <span>Lưu thêm thành mẫu buổi tập (Routine) để tái sử dụng nhanh</span>
            </label>
          )}
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Hủy
          </button>
          <button
            id="save-session-only-btn"
            type="button"
            className="btn btn-subtle"
            disabled={saving || items.length === 0}
            onClick={() => handleSave(false)}
          >
            Lưu vào hôm nay
          </button>
          <button
            id="save-and-start-btn"
            type="button"
            className="btn btn-primary"
            disabled={saving || items.length === 0}
            onClick={() => handleSave(true)}
          >
            <Play size={16} fill="currentColor" />
            <span>Lưu & Vào tập ngay</span>
          </button>
        </div>
      </div>
    </div>
  );
};
