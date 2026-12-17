import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Edit3,
  Layers,
  Play,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { WorkoutRoutine, WorkoutSession } from '../../types/workout';
import {
  calculateSessionSummary,
  createId,
  formatDurationVietnamese,
  formatVietnameseDateLabel,
  generateDefaultSessionName,
  toLocalDateKey,
} from '../../utils/workoutEngine';
import { SessionBuilderModal } from './SessionBuilderModal';

export const SessionsPage: React.FC = () => {
  const {
    sessions,
    routines,
    exercises,
    saveSession,
    deleteSession,
    deleteRoutine,
    startPlayer,
    showToast,
    setActiveTab,
  } = useApp();

  const [builderOpen, setBuilderOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<WorkoutSession | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [selectedDateFilter, setSelectedDateFilter] = useState<string>('');

  const todayKey = toLocalDateKey();

  const todaySessions = useMemo(
    () => sessions.filter((s) => s.dateKey === todayKey),
    [sessions, todayKey]
  );

  const todayStats = useMemo(() => {
    const done = todaySessions.filter((s) => s.status === 'completed' || s.status === 'partial');
    const totalSec = done.reduce((acc, s) => acc + s.actualDuration, 0);
    const totalSets = done.reduce((acc, s) => acc + s.completedSets, 0);
    return {
      totalCount: todaySessions.length,
      doneCount: done.length,
      totalSec,
      totalSets,
    };
  }, [todaySessions]);

  const pastGroupedByDate = useMemo(() => {
    const groups = new Map<string, WorkoutSession[]>();
    for (const s of sessions) {
      if (s.dateKey === todayKey && !selectedDateFilter) continue;
      if (selectedDateFilter && s.dateKey !== selectedDateFilter) continue;
      const list = groups.get(s.dateKey) ?? [];
      list.push(s);
      groups.set(s.dateKey, list);
    }
    return Array.from(groups.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [sessions, todayKey, selectedDateFilter]);

  const handleRepeatSession = async (source: WorkoutSession, startNow: boolean) => {
    const summary = calculateSessionSummary(source.items, source.restBetweenExercises, 0);
    const cloned: WorkoutSession = {
      id: createId('ses'),
      name: `${source.name}`,
      dateKey: toLocalDateKey(),
      status: 'planned',
      restBetweenExercises: source.restBetweenExercises,
      estimatedDuration: summary.totalDurationSeconds,
      actualDuration: 0,
      totalExercises: summary.totalExercises,
      totalSets: summary.totalSets,
      completedSets: 0,
      totalReps: summary.totalReps,
      completedReps: 0,
      items: source.items.map((item) => ({ ...item, uid: createId('item') })),
      createdAt: Date.now(),
    };
    await saveSession(cloned);
    if (startNow) {
      startPlayer(cloned);
    } else {
      showToast(`Đã tạo thêm buổi tập "${cloned.name}" cho hôm nay.`);
    }
  };

  const handleCreateFromRoutine = async (routine: WorkoutRoutine) => {
    const summary = calculateSessionSummary(routine.items, routine.restBetweenExercises, 0);
    const created: WorkoutSession = {
      id: createId('ses'),
      name: routine.name || generateDefaultSessionName(),
      dateKey: toLocalDateKey(),
      status: 'planned',
      restBetweenExercises: routine.restBetweenExercises,
      estimatedDuration: summary.totalDurationSeconds,
      actualDuration: 0,
      totalExercises: summary.totalExercises,
      totalSets: summary.totalSets,
      completedSets: 0,
      totalReps: summary.totalReps,
      completedReps: 0,
      items: routine.items.map((item) => ({ ...item, uid: createId('item') })),
      createdAt: Date.now(),
    };
    await saveSession(created);
    startPlayer(created);
  };

  const handleDeleteSession = async (session: WorkoutSession) => {
    if (!window.confirm(`Xóa buổi tập "${session.name}"?`)) return;
    await deleteSession(session.id);
    showToast('Đã xóa buổi tập.');
  };

  const renderSessionCard = (session: WorkoutSession) => {
    const isExpanded = expandedId === session.id;
    const createdTime = new Date(session.completedAt ?? session.createdAt).toLocaleTimeString(
      'vi-VN',
      { hour: '2-digit', minute: '2-digit' }
    );

    const statusBadge =
      session.status === 'completed' ? (
        <span className="badge badge-success">
          <CheckCircle2 size={13} />
          Hoàn thành
        </span>
      ) : session.status === 'partial' ? (
        <span className="badge badge-rest-ex">Tập dở ({session.completedSets}/{session.totalSets} set)</span>
      ) : (
        <span className="badge badge-work">Sẵn sàng tập</span>
      );

    return (
      <article key={session.id} className="card card-interactive">
        <div className="session-row">
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>{session.name}</h3>
              {statusBadge}
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{createdTime}</span>
            </div>

            <div className="session-meta-row">
              <span className="session-meta-item">
                <Layers size={14} />
                <strong>{session.totalExercises}</strong> bài • {session.totalSets} set •{' '}
                {session.totalReps} rep
              </span>
              <span className="session-meta-item">
                <Clock size={14} />
                {session.status === 'planned' ? 'Dự kiến: ' : 'Thực tế: '}
                <strong>
                  {formatDurationVietnamese(
                    session.status === 'planned'
                      ? session.estimatedDuration
                      : session.actualDuration || session.estimatedDuration
                  )}
                </strong>
              </span>
              <span className="session-meta-item" style={{ color: 'var(--text-muted)' }}>
                Nghỉ chuyển bài: {session.restBetweenExercises}s
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {session.status === 'planned' ? (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => startPlayer(session)}
              >
                <Play size={15} fill="currentColor" />
                <span>Vào tập</span>
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => handleRepeatSession(session, true)}
              >
                <RotateCcw size={14} />
                <span>Tập lại</span>
              </button>
            )}

            {session.status === 'planned' && (
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                title="Sửa buổi tập"
                onClick={() => {
                  setEditingSession(session);
                  setBuilderOpen(true);
                }}
              >
                <Edit3 size={16} />
              </button>
            )}

            <button
              type="button"
              className="btn btn-ghost btn-icon"
              title="Xem danh sách bài tập"
              onClick={() => setExpandedId(isExpanded ? null : session.id)}
            >
              {isExpanded ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
            </button>

            <button
              type="button"
              className="btn btn-danger-ghost btn-icon"
              title="Xóa buổi tập"
              onClick={() => handleDeleteSession(session)}
            >
              <Trash2 size={15} />
            </button>
          </div>
        </div>

        {isExpanded && (
          <div
            style={{
              marginTop: 14,
              paddingTop: 14,
              borderTop: '1px solid var(--border-subtle)',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            {session.items.map((item, idx) => (
              <div
                key={item.uid}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  padding: '8px 12px',
                  borderRadius: 10,
                  background: 'var(--bg-surface-subtle)',
                  fontSize: '0.86rem',
                }}
              >
                <span>
                  <strong style={{ marginRight: 8 }}>{idx + 1}.</strong>
                  {item.name}
                </span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  {item.sets} set × {item.reps} rep • {item.workDuration}s / {item.restBetweenSets}s
                </span>
              </div>
            ))}
          </div>
        )}
      </article>
    );
  };

  return (
    <div>
      <header className="page-header">
        <div>
          <h1 className="page-title">Buổi tập & Lịch sử</h1>
          <p className="page-subtitle">
            Đăng ký không giới hạn số buổi tập mỗi ngày và theo dõi lịch sử luyện tập của bạn.
          </p>
        </div>

        <div className="header-actions">
          {exercises.length === 0 && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setActiveTab('exercises')}
            >
              Quản lý bài tập
            </button>
          )}
          <button
            id="create-session-btn"
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setEditingSession(null);
              setBuilderOpen(true);
            }}
          >
            <Plus size={18} />
            <span>Đăng ký buổi tập</span>
          </button>
        </div>
      </header>

      {/* Today Quick Summary */}
      <div className="summary-strip" style={{ marginBottom: 20 }}>
        <div className="summary-stat">
          <span>
            Hôm nay ({todayKey.split('-').reverse().join('/')})
          </span>
          <strong>
            {todayStats.doneCount} hoàn thành / {todayStats.totalCount} buổi đã đăng ký
          </strong>
        </div>
        <div className="summary-stat">
          <span>Thời gian đã tập hôm nay</span>
          <strong style={{ color: 'var(--accent-primary)' }}>
            {formatDurationVietnamese(todayStats.totalSec)}
          </strong>
        </div>
        <div className="summary-stat">
          <span>Set đã hoàn thành</span>
          <strong>{todayStats.totalSets} set</strong>
        </div>
      </div>

      {/* Saved Routines Quick Launch */}
      {routines.length > 0 && (
        <section style={{ marginBottom: 24 }}>
          <div className="section-heading" style={{ marginTop: 0 }}>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Bookmark size={17} />
              Mẫu buổi tập đã lưu
            </h2>
          </div>
          <div style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 4 }}>
            {routines.map((rtn) => {
              const s = calculateSessionSummary(rtn.items, rtn.restBetweenExercises, 0);
              return (
                <div
                  key={rtn.id}
                  className="card"
                  style={{ minWidth: 230, flexShrink: 0, padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <strong style={{ fontSize: '0.94rem' }}>{rtn.name}</strong>
                    <button
                      type="button"
                      className="btn btn-danger-ghost btn-icon"
                      style={{ width: 26, height: 26 }}
                      onClick={() => deleteRoutine(rtn.id)}
                      title="Xóa mẫu"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {s.totalExercises} bài • {formatDurationVietnamese(s.totalDurationSeconds)}
                  </div>
                  <button
                    type="button"
                    className="btn btn-subtle btn-sm"
                    onClick={() => handleCreateFromRoutine(rtn)}
                  >
                    <Play size={14} fill="currentColor" />
                    <span>Tập mẫu này</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Today's Sessions */}
      <section>
        <div className="section-heading" style={{ marginTop: 0 }}>
          <h2>Các buổi tập hôm nay</h2>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setEditingSession(null);
              setBuilderOpen(true);
            }}
          >
            <Plus size={15} />
            <span>Thêm buổi nữa</span>
          </button>
        </div>

        {todaySessions.length === 0 ? (
          <div className="empty-state">
            <CalendarDays size={38} style={{ color: 'var(--accent-primary)' }} />
            <h3>Chưa có buổi tập nào hôm nay</h3>
            <p>
              Đăng ký buổi tập đầu tiên (ví dụ 5 bài tập) rồi bấm bắt đầu để trình đếm ngược giọng
              đọc đồng hành cùng bạn.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              style={{ marginTop: 4 }}
              onClick={() => {
                setEditingSession(null);
                setBuilderOpen(true);
              }}
            >
              <Plus size={18} />
              <span>Đăng ký buổi tập ngay</span>
            </button>
          </div>
        ) : (
          <div className="session-list">{todaySessions.map(renderSessionCard)}</div>
        )}
      </section>

      {/* Past History */}
      <section style={{ marginTop: 32 }}>
        <div className="section-heading">
          <h2>Lịch sử các ngày trước</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input
              type="date"
              className="input"
              style={{ width: 'auto', padding: '6px 10px', fontSize: '0.84rem' }}
              value={selectedDateFilter}
              onChange={(e) => setSelectedDateFilter(e.target.value)}
              aria-label="Lọc lịch sử theo ngày"
            />
            {selectedDateFilter && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setSelectedDateFilter('')}
              >
                Xóa lọc
              </button>
            )}
          </div>
        </div>

        {pastGroupedByDate.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            {selectedDateFilter
              ? 'Không có buổi tập nào trong ngày đã chọn.'
              : 'Lịch sử các buổi tập những ngày trước sẽ hiển thị tại đây.'}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {pastGroupedByDate.map(([dateKey, daySessions]) => {
              const totalDaySec = daySessions.reduce(
                (acc, s) => acc + (s.actualDuration || s.estimatedDuration),
                0
              );
              return (
                <div key={dateKey}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: 10,
                      fontSize: '0.86rem',
                      fontWeight: 700,
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <span>{formatVietnameseDateLabel(dateKey, todayKey)}</span>
                    <span>
                      {daySessions.length} buổi • {formatDurationVietnamese(totalDaySec)}
                    </span>
                  </div>
                  <div className="session-list">{daySessions.map(renderSessionCard)}</div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {builderOpen && (
        <SessionBuilderModal
          initialSession={editingSession}
          onClose={() => {
            setBuilderOpen(false);
            setEditingSession(null);
          }}
          onSaved={(session, startImmediately) => {
            setBuilderOpen(false);
            setEditingSession(null);
            if (startImmediately) {
              startPlayer(session);
            } else {
              showToast(`Đã lưu buổi tập "${session.name}" vào hôm nay.`);
            }
          }}
        />
      )}
    </div>
  );
};
