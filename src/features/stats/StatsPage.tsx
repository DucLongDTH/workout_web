import React, { useMemo, useState } from 'react';
import {
  Activity,
  Award,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Layers,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { StatsPeriod } from '../../types/workout';
import {
  buildMonthHeatmap,
  calculatePeriodStats,
  shiftAnchorDate,
} from '../../utils/statsCalculator';
import { formatDurationVietnamese } from '../../utils/workoutEngine';
import { StatsBarChart } from './StatsBarChart';

const PERIOD_TABS: { id: StatsPeriod; label: string }[] = [
  { id: 'week', label: 'Tuần' },
  { id: 'month', label: 'Tháng' },
  { id: 'year', label: 'Năm' },
];

const WEEKDAY_HEADERS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

export const StatsPage: React.FC = () => {
  const { sessions } = useApp();
  const [period, setPeriod] = useState<StatsPeriod>('week');
  const [anchorDate, setAnchorDate] = useState<Date>(() => new Date());
  const [metric, setMetric] = useState<'minutes' | 'sessions'>('minutes');

  const stats = useMemo(
    () => calculatePeriodStats(sessions, period, anchorDate),
    [sessions, period, anchorDate]
  );

  const heatmap = useMemo(
    () => buildMonthHeatmap(sessions, anchorDate),
    [sessions, anchorDate]
  );

  const maxExSeconds = stats.topExercises[0]?.totalWorkSeconds || 1;

  return (
    <div>
      <header className="page-header">
        <div>
          <h1 className="page-title">Thống kê luyện tập</h1>
          <p className="page-subtitle">
            Theo dõi tổng số buổi tập, thời lượng, khối lượng set/rep và chuỗi duy trì theo Tuần,
            Tháng, Năm.
          </p>
        </div>

        <div className="segmented-control" role="tablist" aria-label="Chu kỳ thống kê">
          {PERIOD_TABS.map((t) => (
            <button
              key={t.id}
              id={`stats-tab-${t.id}`}
              type="button"
              role="tab"
              aria-selected={period === t.id}
              className={`segmented-btn ${period === t.id ? 'active' : ''}`}
              onClick={() => {
                setPeriod(t.id);
                setAnchorDate(new Date());
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>

      {/* Period Navigator */}
      <div
        className="card"
        style={{
          padding: '12px 16px',
          marginBottom: 18,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <button
          type="button"
          className="btn btn-subtle btn-icon"
          onClick={() => setAnchorDate((d) => shiftAnchorDate(d, period, -1))}
          aria-label="Chu kỳ trước"
        >
          <ChevronLeft size={18} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
          <Calendar size={17} style={{ color: 'var(--accent-primary)' }} />
          <strong style={{ fontSize: '1rem' }}>{stats.periodLabel}</strong>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setAnchorDate(new Date())}
          >
            Hiện tại
          </button>
        </div>

        <button
          type="button"
          className="btn btn-subtle btn-icon"
          onClick={() => setAnchorDate((d) => shiftAnchorDate(d, period, 1))}
          aria-label="Chu kỳ tiếp theo"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid" style={{ marginBottom: 20 }}>
        <div className="kpi-card">
          <div className="kpi-label">
            <span>Tổng buổi tập</span>
            <Activity size={16} style={{ color: 'var(--accent-primary)' }} />
          </div>
          <div className="kpi-value">{stats.totals.sessionsCount}</div>
          <div className="kpi-sub">Trên {stats.totals.activeDays} ngày có tập</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">
            <span>Tổng thời gian</span>
            <Clock size={16} style={{ color: 'var(--accent-rest-set)' }} />
          </div>
          <div className="kpi-value">{formatDurationVietnamese(stats.totals.totalSeconds)}</div>
          <div className="kpi-sub">
            TB: {formatDurationVietnamese(stats.totals.avgDurationSeconds)} / buổi
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">
            <span>Khối lượng hoàn thành</span>
            <Layers size={16} style={{ color: 'var(--accent-rest-ex)' }} />
          </div>
          <div className="kpi-value">{stats.totals.totalSets} set</div>
          <div className="kpi-sub">{stats.totals.totalReps.toLocaleString('vi-VN')} rep tổng</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">
            <span>Chuỗi ngày liên tiếp</span>
            <Flame size={16} style={{ color: 'var(--accent-success)' }} />
          </div>
          <div className="kpi-value" style={{ color: 'var(--accent-success)' }}>
            {stats.streaks.currentStreak} ngày
          </div>
          <div className="kpi-sub">Kỷ lục cao nhất: {stats.streaks.longestStreak} ngày</div>
        </div>
      </div>

      {/* Main Bar Chart */}
      <section className="card" style={{ marginBottom: 20 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 14,
          }}
        >
          <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>
            Biểu đồ theo {period === 'week' ? 'ngày trong tuần' : period === 'month' ? 'ngày trong tháng' : '12 tháng trong năm'}
          </h2>

          <div className="segmented-control">
            <button
              type="button"
              className={`segmented-btn ${metric === 'minutes' ? 'active' : ''}`}
              style={{ padding: '6px 12px', fontSize: '0.8rem' }}
              onClick={() => setMetric('minutes')}
            >
              Thời gian (phút)
            </button>
            <button
              type="button"
              className={`segmented-btn ${metric === 'sessions' ? 'active' : ''}`}
              style={{ padding: '6px 12px', fontSize: '0.8rem' }}
              onClick={() => setMetric('sessions')}
            >
              Số buổi tập
            </button>
          </div>
        </div>

        <StatsBarChart buckets={stats.buckets} metric={metric} />
      </section>

      {/* Bottom Split: Top Exercises & Monthly Heatmap */}
      <div className="form-grid-2" style={{ gap: 18 }}>
        {/* Top Exercises */}
        <section className="card">
          <h2
            style={{
              margin: '0 0 14px',
              fontSize: '1.02rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Award size={18} style={{ color: 'var(--accent-primary)' }} />
            Bài tập thực hiện nhiều nhất
          </h2>

          {stats.topExercises.length === 0 ? (
            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              Hoàn thành buổi tập đầu tiên để xem xếp hạng bài tập của bạn trong giai đoạn này.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {stats.topExercises.map((ex, idx) => {
                const pct = Math.max(8, Math.round((ex.totalWorkSeconds / maxExSeconds) * 100));
                return (
                  <div key={ex.name} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 8,
                        fontSize: '0.88rem',
                      }}
                    >
                      <span style={{ fontWeight: 600 }}>
                        {idx + 1}. {ex.name}
                      </span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {ex.totalSets} set • {formatDurationVietnamese(ex.totalWorkSeconds)}
                      </span>
                    </div>
                    <div
                      style={{
                        height: 7,
                        borderRadius: 99,
                        background: 'var(--bg-surface-subtle)',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          width: `${pct}%`,
                          height: '100%',
                          borderRadius: 99,
                          background: idx === 0 ? 'var(--accent-primary)' : 'var(--accent-rest-set)',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Activity Heatmap */}
        <section className="card">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 14,
              gap: 8,
            }}
          >
            <h2 style={{ margin: 0, fontSize: '1.02rem', fontWeight: 700 }}>
              Lịch hoạt động Tháng {anchorDate.getMonth() + 1}/{anchorDate.getFullYear()}
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              <span>Ít</span>
              <span className="heatmap-cell" style={{ width: 14, height: 14, borderRadius: 4 }} />
              <span className="heatmap-cell lvl-1" style={{ width: 14, height: 14, borderRadius: 4 }} />
              <span className="heatmap-cell lvl-2" style={{ width: 14, height: 14, borderRadius: 4 }} />
              <span className="heatmap-cell lvl-3" style={{ width: 14, height: 14, borderRadius: 4 }} />
              <span>Nhiều</span>
            </div>
          </div>

          <div className="heatmap-grid" style={{ marginBottom: 6 }}>
            {WEEKDAY_HEADERS.map((wd) => (
              <div
                key={wd}
                style={{
                  textAlign: 'center',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  color: 'var(--text-muted)',
                }}
              >
                {wd}
              </div>
            ))}
          </div>

          <div className="heatmap-grid">
            {Array.from({ length: heatmap.leadingEmptyDays }).map((_, i) => (
              <div key={`empty-${i}`} />
            ))}
            {heatmap.days.map((day) => (
              <div
                key={day.dateKey}
                className={`heatmap-cell ${day.level > 0 ? `lvl-${day.level}` : ''}`}
                style={
                  day.isToday
                    ? { outline: '2px solid var(--text-primary)', outlineOffset: 1 }
                    : undefined
                }
                title={
                  day.sessionsCount > 0
                    ? `${day.dateKey}: ${day.sessionsCount} buổi (${day.totalMinutes} phút)`
                    : `${day.dateKey}: Chưa tập`
                }
              >
                {day.dayOfMonth}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
