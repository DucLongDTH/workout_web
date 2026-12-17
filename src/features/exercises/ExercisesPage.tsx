import React, { useMemo, useState } from 'react';
import {
  Clock,
  Copy,
  Dumbbell,
  Edit3,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { ExerciseIllustration } from '../../components/ExerciseIllustration';
import { useApp } from '../../context/AppContext';
import { PRESET_EXERCISES } from '../../data/presetExercises';
import { EXERCISE_CATEGORIES, type Exercise, type ExerciseCategory } from '../../types/workout';
import {
  calculateExerciseDuration,
  createId,
  formatDurationVietnamese,
} from '../../utils/workoutEngine';
import { ExerciseFormModal } from './ExerciseFormModal';

export const ExercisesPage: React.FC = () => {
  const { exercises, saveExercise, deleteExercise, seedPresetExercises, showToast } = useApp();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | ExerciseCategory>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Exercise | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return exercises.filter((ex) => {
      if (selectedCategory !== 'ALL' && ex.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        ex.name.toLowerCase().includes(q) ||
        ex.category.toLowerCase().includes(q) ||
        (ex.notes && ex.notes.toLowerCase().includes(q))
      );
    });
  }, [exercises, search, selectedCategory]);

  const handleDuplicate = async (ex: Exercise) => {
    const now = Date.now();
    await saveExercise({
      ...ex,
      id: createId('ex'),
      name: `${ex.name} (Bản sao)`,
      createdAt: now,
      updatedAt: now,
    });
    showToast(`Đã nhân bản bài tập "${ex.name}".`);
  };

  const handleDelete = async (ex: Exercise) => {
    if (!window.confirm(`Xóa bài tập "${ex.name}" khỏi danh sách?`)) return;
    await deleteExercise(ex.id);
    showToast(`Đã xóa bài tập "${ex.name}".`);
  };

  return (
    <div>
      <header className="page-header">
        <div>
          <h1 className="page-title">Danh sách bài tập</h1>
          <p className="page-subtitle">
            Quản lý thư viện bài tập tại nhà gồm thời gian tập, nghỉ giữa set, số set và số rep.
          </p>
        </div>

        <div className="header-actions">
          <button
            id="seed-presets-btn"
            type="button"
            className="btn btn-secondary"
            onClick={() => seedPresetExercises()}
          >
            <Sparkles size={16} />
            <span>Thêm bài tập mẫu</span>
          </button>
          <button
            id="add-exercise-btn"
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
          >
            <Plus size={18} />
            <span>Thêm bài tập</span>
          </button>
        </div>
      </header>

      {/* Search & Category Filter */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 22 }}>
        <div className="search-box">
          <Search size={17} />
          <input
            id="exercise-search-input"
            className="input"
            type="search"
            placeholder="Tìm kiếm bài tập theo tên hoặc ghi chú..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="chip-row" role="tablist" aria-label="Lọc theo nhóm cơ">
          <button
            type="button"
            className={`chip ${selectedCategory === 'ALL' ? 'active' : ''}`}
            onClick={() => setSelectedCategory('ALL')}
          >
            Tất cả ({exercises.length})
          </button>
          {EXERCISE_CATEGORIES.map((cat) => {
            const count = exercises.filter((e) => e.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                className={`chip ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat} {count > 0 ? `(${count})` : ''}
              </button>
            );
          })}
        </div>
      </div>

      {/* Empty State or Grid */}
      {exercises.length === 0 ? (
        <div className="empty-state">
          <Dumbbell size={40} style={{ color: 'var(--accent-primary)' }} />
          <h3>Chưa có bài tập nào</h3>
          <p>
            Hãy tạo bài tập đầu tiên của riêng bạn hoặc nạp nhanh bộ {PRESET_EXERCISES.length} bài
            tập tại nhà mẫu từ các video hướng dẫn để bắt đầu tập ngay.
          </p>
          <div className="header-actions" style={{ marginTop: 6 }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => seedPresetExercises()}
            >
              <Sparkles size={16} />
              <span>Nạp {PRESET_EXERCISES.length} bài tập mẫu</span>
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setEditing(null);
                setModalOpen(true);
              }}
            >
              <Plus size={18} />
              <span>Tạo bài tập mới</span>
            </button>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <h3>Không tìm thấy bài tập phù hợp</h3>
          <p>Thử đổi từ khóa tìm kiếm hoặc chọn nhóm cơ khác.</p>
        </div>
      ) : (
        <div className="exercise-grid">
          {filtered.map((ex) => {
            const totalDuration = calculateExerciseDuration(ex);
            return (
              <article key={ex.id} className="card card-interactive exercise-card">
                <div className="exercise-card-top" style={{ alignItems: 'center' }}>
                  <span className="badge badge-neutral">{ex.category}</span>
                  <div style={{ display: 'flex', gap: 2, flexShrink: 0 }}>
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon"
                      title="Sửa bài tập"
                      onClick={() => {
                        setEditing(ex);
                        setModalOpen(true);
                      }}
                    >
                      <Edit3 size={16} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon"
                      title="Nhân bản"
                      onClick={() => handleDuplicate(ex)}
                    >
                      <Copy size={15} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger-ghost btn-icon"
                      title="Xóa bài tập"
                      onClick={() => handleDelete(ex)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div className="exercise-thumb">
                    <ExerciseIllustration
                      name={ex.name}
                      category={ex.category}
                      illustrationId={ex.illustrationId}
                      size="sm"
                    />
                  </div>
                  <h3 className="exercise-card-name" style={{ flex: 1, minWidth: 0 }}>
                    {ex.name}
                  </h3>
                </div>

                <div className="exercise-metrics">
                  <div className="metric-cell">
                    <span className="metric-num" style={{ color: 'var(--accent-primary)' }}>
                      {ex.workDuration}s
                    </span>
                    <span className="metric-label">Tập</span>
                  </div>
                  <div className="metric-cell">
                    <span className="metric-num" style={{ color: 'var(--accent-rest-set)' }}>
                      {ex.restBetweenSets}s
                    </span>
                    <span className="metric-label">Nghỉ set</span>
                  </div>
                  <div className="metric-cell">
                    <span className="metric-num">{ex.sets}</span>
                    <span className="metric-label">Set</span>
                  </div>
                  <div className="metric-cell">
                    <span className="metric-num">{ex.reps}</span>
                    <span className="metric-label">Rep</span>
                  </div>
                </div>

                {ex.notes && (
                  <p
                    style={{
                      margin: 0,
                      fontSize: '0.84rem',
                      color: 'var(--text-secondary)',
                      lineHeight: 1.45,
                    }}
                  >
                    {ex.notes}
                  </p>
                )}

                <div className="exercise-card-footer">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Clock size={14} />
                    Tổng: <strong>{formatDurationVietnamese(totalDuration)}</strong>
                  </span>
                  <span>{ex.sets * ex.reps} rep tổng</span>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {modalOpen && (
        <ExerciseFormModal
          initial={editing}
          onClose={() => {
            setModalOpen(false);
            setEditing(null);
          }}
          onSave={async (saved) => {
            await saveExercise(saved);
            showToast(editing ? `Đã cập nhật "${saved.name}".` : `Đã thêm bài tập "${saved.name}".`);
          }}
        />
      )}
    </div>
  );
};
