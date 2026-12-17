import React, { useState } from 'react';
import { X } from 'lucide-react';
import {
  EXERCISE_CATEGORIES,
  type Exercise,
  type ExerciseCategory,
} from '../../types/workout';
import {
  calculateExerciseDuration,
  createId,
  formatDurationVietnamese,
} from '../../utils/workoutEngine';

interface ExerciseFormModalProps {
  initial?: Exercise | null;
  onClose: () => void;
  onSave: (exercise: Exercise) => Promise<void>;
}

export const ExerciseFormModal: React.FC<ExerciseFormModalProps> = ({
  initial,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState(initial?.name ?? '');
  const [workDuration, setWorkDuration] = useState(initial?.workDuration ?? 45);
  const [restBetweenSets, setRestBetweenSets] = useState(initial?.restBetweenSets ?? 15);
  const [sets, setSets] = useState(initial?.sets ?? 3);
  const [reps, setReps] = useState(initial?.reps ?? 15);
  const [category, setCategory] = useState<ExerciseCategory>(initial?.category ?? 'Toàn thân');
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const previewDuration = calculateExerciseDuration({ workDuration, restBetweenSets, sets });

  const adjust = (setter: React.Dispatch<React.SetStateAction<number>>, delta: number, min: number, max: number) => {
    setter((prev) => Math.max(min, Math.min(max, prev + delta)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Vui lòng nhập tên bài tập.');
      return;
    }
    if (workDuration < 5) {
      setError('Thời gian tập tối thiểu 5 giây.');
      return;
    }
    if (sets < 1) {
      setError('Số lượng set tối thiểu là 1.');
      return;
    }

    setSaving(true);
    try {
      const now = Date.now();
      await onSave({
        id: initial?.id ?? createId('ex'),
        name: trimmed,
        workDuration: Math.round(workDuration),
        restBetweenSets: Math.max(0, Math.round(restBetweenSets)),
        sets: Math.max(1, Math.round(sets)),
        reps: Math.max(0, Math.round(reps)),
        category,
        notes: notes.trim() || undefined,
        createdAt: initial?.createdAt ?? now,
        updatedAt: now,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="ex-modal-title">
      <div className="modal-panel">
        <div className="modal-header">
          <h2 id="ex-modal-title">{initial ? 'Chỉnh sửa bài tập' : 'Thêm bài tập mới'}</h2>
          <button type="button" className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Đóng">
            <X size={18} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, overflow: 'hidden' }}
        >
          <div className="modal-body">
            {error && (
              <div
                style={{
                  padding: '10px 14px',
                  borderRadius: 12,
                  background: 'var(--accent-danger-soft)',
                  color: 'var(--accent-danger)',
                  fontSize: '0.88rem',
                  fontWeight: 600,
                }}
              >
                {error}
              </div>
            )}

            <div className="field">
              <label htmlFor="ex-name">Tên bài tập *</label>
              <input
                id="ex-name"
                className="input"
                type="text"
                placeholder="VD: Chống đẩy, Squat, Plank..."
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError(null);
                }}
                autoFocus
              />
            </div>

            <div className="field">
              <label htmlFor="ex-category">Nhóm cơ / Phân loại</label>
              <select
                id="ex-category"
                className="select"
                value={category}
                onChange={(e) => setCategory(e.target.value as ExerciseCategory)}
              >
                {EXERCISE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="ex-work">Thời gian tập mỗi set (giây)</label>
                <div className="stepper-input">
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() => adjust(setWorkDuration, -5, 5, 600)}
                  >
                    −
                  </button>
                  <input
                    id="ex-work"
                    className="input"
                    type="number"
                    min={5}
                    max={600}
                    value={workDuration}
                    onChange={(e) => setWorkDuration(Number(e.target.value) || 0)}
                  />
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() => adjust(setWorkDuration, 5, 5, 600)}
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="field">
                <label htmlFor="ex-rest">Nghỉ giữa các set (giây)</label>
                <div className="stepper-input">
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() => adjust(setRestBetweenSets, -5, 0, 300)}
                  >
                    −
                  </button>
                  <input
                    id="ex-rest"
                    className="input"
                    type="number"
                    min={0}
                    max={300}
                    value={restBetweenSets}
                    onChange={(e) => setRestBetweenSets(Number(e.target.value) || 0)}
                  />
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() => adjust(setRestBetweenSets, 5, 0, 300)}
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="field">
                <label htmlFor="ex-sets">Số lượng Set</label>
                <div className="stepper-input">
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() => adjust(setSets, -1, 1, 20)}
                  >
                    −
                  </button>
                  <input
                    id="ex-sets"
                    className="input"
                    type="number"
                    min={1}
                    max={20}
                    value={sets}
                    onChange={(e) => setSets(Number(e.target.value) || 1)}
                  />
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() => adjust(setSets, 1, 1, 20)}
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="field">
                <label htmlFor="ex-reps">Số lượng Rep mục tiêu / set</label>
                <div className="stepper-input">
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() => adjust(setReps, -1, 0, 200)}
                  >
                    −
                  </button>
                  <input
                    id="ex-reps"
                    className="input"
                    type="number"
                    min={0}
                    max={200}
                    value={reps}
                    onChange={(e) => setReps(Number(e.target.value) || 0)}
                  />
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() => adjust(setReps, 1, 0, 200)}
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <div className="field">
              <label htmlFor="ex-notes">Ghi chú kỹ thuật (tùy chọn)</label>
              <textarea
                id="ex-notes"
                className="textarea"
                rows={2}
                placeholder="VD: Giữ lưng thẳng, thở ra khi đẩy lên..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <div className="summary-strip">
              <div className="summary-stat">
                <span>Tổng thời gian bài tập này</span>
                <strong>{formatDurationVietnamese(previewDuration)}</strong>
              </div>
              <div className="summary-stat" style={{ textAlign: 'right' }}>
                <span>Tổng khối lượng</span>
                <strong>
                  {sets} set × {reps} rep = {sets * reps} rep
                </strong>
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Hủy
            </button>
            <button id="ex-save-btn" type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Đang lưu...' : initial ? 'Cập nhật bài tập' : 'Lưu bài tập'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
