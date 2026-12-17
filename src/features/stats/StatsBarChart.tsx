import React, { useState } from 'react';
import type { StatsBucket } from '../../types/workout';
import { formatDurationVietnamese } from '../../utils/workoutEngine';

interface StatsBarChartProps {
  buckets: StatsBucket[];
  metric: 'minutes' | 'sessions';
}

export const StatsBarChart: React.FC<StatsBarChartProps> = ({ buckets, metric }) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const values = buckets.map((b) => (metric === 'minutes' ? b.totalMinutes : b.sessionsCount));
  const rawMax = Math.max(...values, 0);
  const minScale = metric === 'minutes' ? 4 : 4;
  const paddedMax = rawMax === 0 ? (metric === 'minutes' ? 20 : 4) : Math.max(minScale, Math.ceil(rawMax * 1.15));
  const maxValue = Math.ceil(paddedMax / 4) * 4;

  const isDense = buckets.length > 14;
  const chartHeight = 220;
  const chartTop = 18;
  const chartBottom = 34;
  const plotHeight = chartHeight - chartTop - chartBottom;
  const viewWidth = isDense ? Math.max(660, buckets.length * 22) : 640;
  const leftPad = 40;
  const rightPad = 14;
  const plotWidth = viewWidth - leftPad - rightPad;
  const stepWidth = plotWidth / Math.max(1, buckets.length);
  const barWidth = Math.max(8, Math.min(34, stepWidth * (isDense ? 0.62 : 0.48)));

  const gridTicks = [0, 0.25, 0.5, 0.75, 1];
  const hovered = hoveredIndex !== null ? buckets[hoveredIndex] : null;

  return (
    <div>
      {/* Hover detail bar */}
      <div
        style={{
          minHeight: 28,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 8,
          marginBottom: 8,
          fontSize: '0.84rem',
          color: 'var(--text-secondary)',
        }}
      >
        {hovered ? (
          <>
            <strong style={{ color: 'var(--text-primary)' }}>{hovered.label}</strong>
            <span>
              <strong>{hovered.sessionsCount}</strong> buổi •{' '}
              <strong>{formatDurationVietnamese(hovered.totalSeconds)}</strong> •{' '}
              {hovered.totalSets} set • {hovered.totalReps} rep
            </span>
          </>
        ) : (
          <span>Rê chuột hoặc chạm vào từng cột để xem chi tiết số buổi, thời gian và set/rep.</span>
        )}
      </div>

      <div className="chart-container">
        <svg
          viewBox={`0 0 ${viewWidth} ${chartHeight}`}
          style={{ width: '100%', minWidth: isDense ? 560 : 320, height: 'auto', display: 'block' }}
          role="img"
          aria-label="Biểu đồ thống kê luyện tập"
        >
          {/* Horizontal gridlines & Y axis labels */}
          {gridTicks.map((ratio) => {
            const y = chartTop + plotHeight * (1 - ratio);
            const tickVal = Math.round(maxValue * ratio);
            return (
              <g key={ratio}>
                <line
                  x1={leftPad}
                  x2={viewWidth - rightPad}
                  y1={y}
                  y2={y}
                  stroke="var(--border-subtle)"
                  strokeDasharray={ratio === 0 ? undefined : '3 4'}
                  strokeWidth={1}
                />
                <text
                  x={leftPad - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize={11}
                  fill="var(--text-muted)"
                  fontFamily="var(--font-mono)"
                >
                  {tickVal}
                </text>
              </g>
            );
          })}

          {/* Bars */}
          {buckets.map((b, idx) => {
            const val = values[idx];
            const barHeight = val > 0 ? Math.max(5, (val / maxValue) * plotHeight) : 0;
            const cx = leftPad + idx * stepWidth + stepWidth / 2;
            const x = cx - barWidth / 2;
            const y = chartTop + plotHeight - barHeight;
            const isHovered = hoveredIndex === idx;
            const showLabel =
              !isDense || idx === 0 || idx === buckets.length - 1 || (idx + 1) % 3 === 0 || b.isCurrent;

            return (
              <g
                key={b.key}
                style={{ cursor: 'pointer' }}
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
                onClick={() => setHoveredIndex(idx)}
              >
                {/* Invisible hit column for smooth hovering */}
                <rect
                  x={leftPad + idx * stepWidth}
                  y={chartTop}
                  width={stepWidth}
                  height={plotHeight + chartBottom}
                  fill="transparent"
                />

                {barHeight > 0 ? (
                  <rect
                    x={x}
                    y={y}
                    width={barWidth}
                    height={barHeight}
                    rx={Math.min(6, barWidth / 2)}
                    fill={
                      isHovered
                        ? 'var(--accent-primary-hover)'
                        : b.isCurrent
                          ? 'var(--accent-primary)'
                          : 'var(--accent-rest-set)'
                    }
                    opacity={hoveredIndex !== null && !isHovered ? 0.55 : 0.95}
                  />
                ) : (
                  <rect
                    x={x}
                    y={chartTop + plotHeight - 3}
                    width={barWidth}
                    height={3}
                    rx={1.5}
                    fill="var(--border-subtle)"
                  />
                )}

                {showLabel && (
                  <text
                    x={cx}
                    y={chartHeight - 10}
                    textAnchor="middle"
                    fontSize={11}
                    fontWeight={b.isCurrent || isHovered ? 700 : 500}
                    fill={b.isCurrent ? 'var(--accent-primary)' : 'var(--text-muted)'}
                  >
                    {b.shortLabel}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
