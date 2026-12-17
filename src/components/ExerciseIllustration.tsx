import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { ExerciseCategory, ExerciseIllustrationId } from '../types/workout';
import {
  EXERCISE_RIGS,
  interpolatePose,
  resolveExerciseIllustration,
  type Point2D,
} from '../utils/exerciseIllustrations';

interface ExerciseIllustrationProps {
  name: string;
  category?: ExerciseCategory;
  illustrationId?: ExerciseIllustrationId;
  animated?: boolean;
  paused?: boolean;
  speed?: number; // 1 = normal, 0.65 = slow-mo
  size?: 'sm' | 'md' | 'lg';
  accentOverride?: string;
  className?: string;
}

function limbPath(a: Point2D, b: Point2D, c: Point2D): string {
  return `M ${a[0].toFixed(1)} ${a[1].toFixed(1)} L ${b[0].toFixed(1)} ${b[1].toFixed(1)} L ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
}

export const ExerciseIllustration: React.FC<ExerciseIllustrationProps> = ({
  name,
  category,
  illustrationId,
  animated = false,
  paused = false,
  speed = 1,
  size = 'lg',
  accentOverride,
  className = '',
}) => {
  const resolvedId = useMemo(
    () => resolveExerciseIllustration({ name, category, illustrationId }),
    [name, category, illustrationId]
  );

  const rig = EXERCISE_RIGS[resolvedId];
  const [progress, setProgress] = useState<number>(rig.heroProgress);
  const lastFrameRef = useRef<number | null>(null);
  const progressRef = useRef<number>(rig.heroProgress);

  // Reset to clean starting frame whenever exercise changes
  useEffect(() => {
    const startFrame = animated ? 0 : rig.heroProgress;
    progressRef.current = startFrame;
    setProgress(startFrame);
    lastFrameRef.current = null;
  }, [resolvedId, animated, rig.heroProgress]);

  useEffect(() => {
    if (!animated || paused) {
      lastFrameRef.current = null;
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      progressRef.current = rig.heroProgress;
      setProgress(rig.heroProgress);
      return;
    }

    let rafId = 0;
    const tick = (now: number) => {
      if (lastFrameRef.current !== null) {
        const dt = Math.min(80, now - lastFrameRef.current);
        const step = (dt * speed) / rig.cycleMs;
        progressRef.current = (progressRef.current + step) % 1;
        setProgress(progressRef.current);
      }
      lastFrameRef.current = now;
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      lastFrameRef.current = null;
    };
  }, [animated, paused, speed, rig.cycleMs, rig.heroProgress]);

  const pose = useMemo(
    () => interpolatePose(rig.poses, animated ? progress : rig.heroProgress),
    [rig.poses, animated, progress, rig.heroProgress]
  );

  // Dynamic floor shadow under center of mass (shrinks smoothly when airborne)
  const lowestFootY = Math.max(pose.lFoot[1], pose.rFoot[1], pose.lKnee[1], pose.rKnee[1]);
  const airLift = Math.max(0, 172 - lowestFootY);
  const shadowScale = rig.hasJumpShadow ? Math.max(0.55, 1 - airLift / 55) : 1;
  const shadowCx = (pose.hip[0] + (pose.lFoot[0] + pose.rFoot[0]) / 2) / 2;

  const accentColor = accentOverride || 'var(--phase-color, var(--accent-primary))';
  const torsoMidX = (pose.neck[0] + pose.hip[0]) / 2;
  const torsoMidY = (pose.neck[1] + pose.hip[1]) / 2;

  // Slightly thicker strokes on small thumbnails for crisp legibility
  const strokeBoost = size === 'sm' ? 1.18 : 1;
  const legStroke = 12 * strokeBoost;
  const armStroke = 9.5 * strokeBoost;
  const torsoStroke = 18 * strokeBoost;
  const headRadius = 11.5 * (size === 'sm' ? 1.12 : 1);

  return (
    <svg
      viewBox="0 0 280 200"
      className={`exercise-illus-svg exercise-illus-${size} ${className}`}
      role="img"
      aria-label={`Minh họa động tác ${name}`}
    >
      {/* Subtle workout mat floor */}
      <rect
        x="24"
        y="173"
        width="232"
        height="7"
        rx="3.5"
        fill="var(--illus-mat)"
      />

      {/* Dynamic contact shadow */}
      <ellipse
        cx={shadowCx.toFixed(1)}
        cy="176"
        rx={(52 * shadowScale).toFixed(1)}
        ry={(5 * shadowScale).toFixed(1)}
        fill="var(--illus-shadow)"
      />

      {/* Active muscle focus aura (soft radial indicator on torso/core/lower) */}
      <circle
        cx={
          rig.focusZone === 'lower'
            ? ((pose.lKnee[0] + pose.rKnee[0]) / 2).toFixed(1)
            : rig.focusZone === 'upper'
              ? pose.neck[0].toFixed(1)
              : torsoMidX.toFixed(1)
        }
        cy={
          rig.focusZone === 'lower'
            ? ((pose.lKnee[1] + pose.rKnee[1]) / 2).toFixed(1)
            : rig.focusZone === 'upper'
              ? pose.neck[1].toFixed(1)
              : torsoMidY.toFixed(1)
        }
        r={size === 'sm' ? '20' : '28'}
        fill={accentColor}
        opacity="0.14"
      />

      {/* Far limbs (depth layer behind torso) */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path
          d={limbPath(pose.hip, pose.lKnee, pose.lFoot)}
          stroke="var(--illus-limb-far)"
          strokeWidth={legStroke}
        />
        <path
          d={limbPath(pose.lShoulder, pose.lElbow, pose.lHand)}
          stroke="var(--illus-limb-far)"
          strokeWidth={armStroke}
        />
      </g>

      {/* Athletic torso capsule (accent-colored jersey/core highlight) */}
      <line
        x1={pose.neck[0].toFixed(1)}
        y1={pose.neck[1].toFixed(1)}
        x2={pose.hip[0].toFixed(1)}
        y2={pose.hip[1].toFixed(1)}
        stroke={accentColor}
        strokeWidth={torsoStroke}
        strokeLinecap="round"
      />

      {/* Head */}
      <circle
        cx={pose.head[0].toFixed(1)}
        cy={pose.head[1].toFixed(1)}
        r={headRadius.toFixed(1)}
        fill="var(--illus-limb-near)"
      />

      {/* Near limbs (foreground crisp contrast) */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path
          d={limbPath(pose.hip, pose.rKnee, pose.rFoot)}
          stroke="var(--illus-limb-near)"
          strokeWidth={legStroke}
        />
        <path
          d={limbPath(pose.rShoulder, pose.rElbow, pose.rHand)}
          stroke="var(--illus-limb-near)"
          strokeWidth={armStroke}
        />
      </g>

      {/* Subtle joint dots on near knee & elbow for clear angle readability */}
      {size !== 'sm' && (
        <g fill="var(--bg-surface)" opacity="0.72">
          <circle cx={pose.rKnee[0].toFixed(1)} cy={pose.rKnee[1].toFixed(1)} r="2.6" />
          <circle cx={pose.rElbow[0].toFixed(1)} cy={pose.rElbow[1].toFixed(1)} r="2.2" />
        </g>
      )}
    </svg>
  );
};
