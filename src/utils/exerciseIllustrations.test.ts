import { describe, expect, it } from 'vitest';
import { PRESET_EXERCISES, PRESET_ROUTINES } from '../data/presetExercises';
import {
  EXERCISE_RIGS,
  interpolatePose,
  resolveExerciseIllustration,
} from './exerciseIllustrations';

const GENERIC_IDS = new Set([
  'generic_cardio',
  'generic_core',
  'generic_upper',
  'generic_lower',
]);

describe('exerciseIllustrations', () => {
  it('maps every preset exercise to a dedicated non-generic illustration even without illustrationId', () => {
    for (const ex of PRESET_EXERCISES) {
      const explicitId = resolveExerciseIllustration({
        name: ex.name,
        category: ex.category,
        illustrationId: ex.illustrationId,
      });
      const inferredId = resolveExerciseIllustration({
        name: ex.name,
        category: ex.category,
      });

      expect(GENERIC_IDS.has(explicitId)).toBe(false);
      expect(inferredId).toBe(explicitId);
      expect(EXERCISE_RIGS[explicitId].poses.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('maps every exercise across all 3 video preset routines to dedicated illustrations', () => {
    for (const routine of PRESET_ROUTINES) {
      for (const item of routine.items) {
        const resolved = resolveExerciseIllustration({
          name: item.name,
          category: item.category,
        });
        expect(GENERIC_IDS.has(resolved)).toBe(false);
        expect(resolved).toBe(item.illustrationId);
      }
    }
  });

  it('falls back to matching muscle category for unrecognized custom exercises', () => {
    expect(resolveExerciseIllustration({ name: 'Bài tập tự tạo A', category: 'Bụng' })).toBe(
      'generic_core'
    );
    expect(resolveExerciseIllustration({ name: 'Bài tập tự tạo B', category: 'Ngực' })).toBe(
      'generic_upper'
    );
    expect(resolveExerciseIllustration({ name: 'Bài tập tự tạo C', category: 'Chân' })).toBe(
      'generic_lower'
    );
    expect(resolveExerciseIllustration({ name: 'Bài tập tự tạo D', category: 'Cardio' })).toBe(
      'generic_cardio'
    );
  });

  it('interpolates poses smoothly without NaN across all progress values', () => {
    const rig = EXERCISE_RIGS.squat_cross_kick;
    for (const t of [0, 0.125, 0.25, 0.5, 0.75, 0.999]) {
      const pose = interpolatePose(rig.poses, t);
      for (const pt of Object.values(pose)) {
        expect(Number.isFinite(pt[0])).toBe(true);
        expect(Number.isFinite(pt[1])).toBe(true);
      }
    }
  });
});
