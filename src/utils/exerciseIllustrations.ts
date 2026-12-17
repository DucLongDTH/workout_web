import type { ExerciseCategory, ExerciseIllustrationId } from '../types/workout';

export type Point2D = [number, number];

export interface KeyPose {
  head: Point2D;
  neck: Point2D;
  hip: Point2D;
  lShoulder: Point2D;
  lElbow: Point2D;
  lHand: Point2D;
  rShoulder: Point2D;
  rElbow: Point2D;
  rHand: Point2D;
  lKnee: Point2D;
  lFoot: Point2D;
  rKnee: Point2D;
  rFoot: Point2D;
}

export type FocusZone = 'upper' | 'core' | 'lower' | 'cardio';

export interface ExerciseRigDefinition {
  id: ExerciseIllustrationId;
  label: string;
  focusZone: FocusZone;
  cycleMs: number;
  heroProgress: number; // 0..1 frame used when static thumbnail is rendered
  hasJumpShadow?: boolean;
  defaultTip: string;
  poses: KeyPose[];
}

function mirrorX(pose: KeyPose, axis = 140): KeyPose {
  const m = ([x, y]: Point2D): Point2D => [axis * 2 - x, y];
  return {
    head: m(pose.head),
    neck: m(pose.neck),
    hip: m(pose.hip),
    lShoulder: m(pose.rShoulder),
    lElbow: m(pose.rElbow),
    lHand: m(pose.rHand),
    rShoulder: m(pose.lShoulder),
    rElbow: m(pose.lElbow),
    rHand: m(pose.lHand),
    lKnee: m(pose.rKnee),
    lFoot: m(pose.rFoot),
    rKnee: m(pose.lKnee),
    rFoot: m(pose.lFoot),
  };
}

// --- Shared Canonical Poses ---

const STAND_HANDS_HEAD: KeyPose = {
  head: [140, 44],
  neck: [140, 60],
  hip: [140, 112],
  lShoulder: [126, 65],
  lElbow: [104, 52],
  lHand: [128, 44],
  rShoulder: [154, 65],
  rElbow: [176, 52],
  rHand: [152, 44],
  lKnee: [131, 143],
  lFoot: [129, 172],
  rKnee: [149, 143],
  rFoot: [151, 172],
};

const OBLIQUE_LEFT: KeyPose = {
  head: [125, 49],
  neck: [130, 65],
  hip: [140, 112],
  lShoulder: [117, 72],
  lElbow: [103, 94],
  lHand: [119, 51],
  rShoulder: [145, 62],
  rElbow: [168, 45],
  rHand: [137, 45],
  lKnee: [103, 102],
  lFoot: [114, 134],
  rKnee: [147, 143],
  rFoot: [149, 172],
};

const SQUAT_FRONT_HANDS_HEAD: KeyPose = {
  head: [140, 72],
  neck: [140, 88],
  hip: [140, 138],
  lShoulder: [126, 93],
  lElbow: [105, 80],
  lHand: [128, 72],
  rShoulder: [154, 93],
  rElbow: [175, 80],
  rHand: [152, 72],
  lKnee: [108, 142],
  lFoot: [114, 172],
  rKnee: [172, 142],
  rFoot: [166, 172],
};

const CROSS_KICK_LEFT: KeyPose = {
  head: [135, 45],
  neck: [137, 61],
  hip: [142, 112],
  lShoulder: [123, 66],
  lElbow: [104, 58],
  lHand: [126, 48],
  rShoulder: [152, 68],
  rElbow: [134, 96],
  rHand: [140, 50],
  lKnee: [132, 104],
  lFoot: [147, 136],
  rKnee: [148, 143],
  rFoot: [149, 172],
};

export const EXERCISE_RIGS: Record<ExerciseIllustrationId, ExerciseRigDefinition> = {
  jumping_jacks: {
    id: 'jumping_jacks',
    label: 'Jumping Jack',
    focusZone: 'cardio',
    cycleMs: 1150,
    heroProgress: 0.5,
    hasJumpShadow: true,
    defaultTip: 'Bật nhảy mở rộng tay chân nhịp nhàng, tiếp đất êm bằng mũi chân.',
    poses: [
      {
        head: [140, 46],
        neck: [140, 62],
        hip: [140, 112],
        lShoulder: [127, 66],
        lElbow: [121, 90],
        lHand: [119, 113],
        rShoulder: [153, 66],
        rElbow: [159, 90],
        rHand: [161, 113],
        lKnee: [133, 143],
        lFoot: [133, 172],
        rKnee: [147, 143],
        rFoot: [147, 172],
      },
      {
        head: [140, 36],
        neck: [140, 52],
        hip: [140, 102],
        lShoulder: [127, 56],
        lElbow: [103, 38],
        lHand: [122, 16],
        rShoulder: [153, 56],
        rElbow: [177, 38],
        rHand: [158, 16],
        lKnee: [116, 132],
        lFoot: [99, 160],
        rKnee: [164, 132],
        rFoot: [181, 160],
      },
    ],
  },

  oblique_crunch: {
    id: 'oblique_crunch',
    label: 'Gập chân liên sườn',
    focusZone: 'core',
    cycleMs: 2200,
    heroProgress: 0.25,
    defaultTip: 'Giữ tay sau đầu, nâng cao gối sang ngang chạm khuỷu tay cùng bên để siết cơ liên sườn.',
    poses: [STAND_HANDS_HEAD, OBLIQUE_LEFT, STAND_HANDS_HEAD, mirrorX(OBLIQUE_LEFT)],
  },

  squat_cross_kick: {
    id: 'squat_cross_kick',
    label: 'Squat đá chéo chân',
    focusZone: 'lower',
    cycleMs: 2700,
    heroProgress: 0.25,
    defaultTip: 'Hạ Squat lưng thẳng, đứng lên co gối đá chéo chạm khuỷu tay đối diện luân phiên hai bên.',
    poses: [
      SQUAT_FRONT_HANDS_HEAD,
      CROSS_KICK_LEFT,
      SQUAT_FRONT_HANDS_HEAD,
      mirrorX(CROSS_KICK_LEFT),
    ],
  },

  high_knees: {
    id: 'high_knees',
    label: 'Nâng cao gối',
    focusZone: 'cardio',
    cycleMs: 920,
    heroProgress: 0.0,
    hasJumpShadow: true,
    defaultTip: 'Chạy tại chỗ nâng gối cao ngang hông, kết hợp đánh tay ngược chiều thật đều nhịp.',
    poses: [
      {
        head: [144, 42],
        neck: [140, 58],
        hip: [134, 108],
        lShoulder: [138, 63],
        lElbow: [118, 86],
        lHand: [106, 102],
        rShoulder: [142, 63],
        rElbow: [160, 84],
        rHand: [176, 66],
        lKnee: [174, 104],
        lFoot: [166, 138],
        rKnee: [132, 140],
        rFoot: [124, 170],
      },
      {
        head: [144, 42],
        neck: [140, 58],
        hip: [134, 108],
        lShoulder: [138, 63],
        lElbow: [158, 84],
        lHand: [174, 66],
        rShoulder: [142, 63],
        rElbow: [120, 86],
        rHand: [108, 102],
        lKnee: [132, 140],
        lFoot: [124, 170],
        rKnee: [174, 104],
        rFoot: [166, 138],
      },
    ],
  },

  jumping_squat: {
    id: 'jumping_squat',
    label: 'Jumping Squat',
    focusZone: 'lower',
    cycleMs: 1650,
    heroProgress: 0.5,
    hasJumpShadow: true,
    defaultTip: 'Hạ Squat sâu rồi bật nhảy thẳng lên, tiếp đất êm bằng mũi chân và hạ gối giảm lực.',
    poses: [
      {
        head: [156, 78],
        neck: [148, 92],
        hip: [112, 136],
        lShoulder: [146, 96],
        lElbow: [172, 98],
        lHand: [194, 92],
        rShoulder: [150, 98],
        rElbow: [176, 102],
        rHand: [198, 96],
        lKnee: [156, 138],
        lFoot: [144, 172],
        rKnee: [162, 138],
        rFoot: [150, 172],
      },
      {
        head: [142, 26],
        neck: [140, 42],
        hip: [138, 94],
        lShoulder: [138, 48],
        lElbow: [122, 74],
        lHand: [108, 94],
        rShoulder: [142, 48],
        rElbow: [126, 76],
        rHand: [114, 96],
        lKnee: [140, 126],
        lFoot: [136, 154],
        rKnee: [144, 126],
        rFoot: [140, 154],
      },
    ],
  },

  knee_pushup: {
    id: 'knee_pushup',
    label: 'Chống đẩy quỳ gối',
    focusZone: 'upper',
    cycleMs: 1900,
    heroProgress: 0.45,
    defaultTip: 'Quỳ gối trên thảm, giữ thẳng lưng từ đầu tới gối, hạ ngực chậm rồi đẩy lên.',
    poses: [
      {
        head: [214, 86],
        neck: [198, 96],
        hip: [134, 132],
        lShoulder: [190, 102],
        lElbow: [188, 136],
        lHand: [192, 171],
        rShoulder: [194, 104],
        rElbow: [192, 138],
        rHand: [196, 171],
        lKnee: [86, 170],
        lFoot: [56, 146],
        rKnee: [92, 170],
        rFoot: [62, 148],
      },
      {
        head: [218, 140],
        neck: [202, 144],
        hip: [136, 157],
        lShoulder: [192, 147],
        lElbow: [166, 133],
        lHand: [192, 171],
        rShoulder: [196, 149],
        rElbow: [170, 135],
        rHand: [196, 171],
        lKnee: [86, 170],
        lFoot: [56, 146],
        rKnee: [92, 170],
        rFoot: [62, 148],
      },
    ],
  },

  mountain_climbers: {
    id: 'mountain_climbers',
    label: 'Leo núi (Mountain Climbers)',
    focusZone: 'cardio',
    cycleMs: 980,
    heroProgress: 0.0,
    defaultTip: 'Giữ vai thẳng trên cổ tay ở tư thế plank cao, kéo gối luân phiên nhanh về phía ngực.',
    poses: [
      {
        head: [218, 96],
        neck: [202, 104],
        hip: [136, 126],
        lShoulder: [194, 110],
        lElbow: [196, 140],
        lHand: [198, 171],
        rShoulder: [198, 112],
        rElbow: [200, 142],
        rHand: [202, 171],
        lKnee: [168, 142],
        lFoot: [148, 166],
        rKnee: [96, 148],
        rFoot: [54, 170],
      },
      {
        head: [218, 96],
        neck: [202, 104],
        hip: [136, 126],
        lShoulder: [194, 110],
        lElbow: [196, 140],
        lHand: [198, 171],
        rShoulder: [198, 112],
        rElbow: [200, 142],
        rHand: [202, 171],
        lKnee: [96, 148],
        lFoot: [54, 170],
        rKnee: [168, 142],
        rFoot: [148, 166],
      },
    ],
  },

  seated_knee_tucks: {
    id: 'seated_knee_tucks',
    label: 'Ngồi co gối',
    focusZone: 'core',
    cycleMs: 1750,
    heroProgress: 0.5,
    defaultTip: 'Tựa nhẹ hai tay sau lưng, giữ chân lơ lửng không chạm sàn và co gối kéo về ngực siết bụng.',
    poses: [
      {
        head: [78, 98],
        neck: [92, 110],
        hip: [130, 166],
        lShoulder: [96, 116],
        lElbow: [86, 144],
        lHand: [82, 171],
        rShoulder: [102, 118],
        rElbow: [92, 146],
        rHand: [88, 171],
        lKnee: [178, 156],
        lFoot: [224, 148],
        rKnee: [182, 158],
        rFoot: [228, 150],
      },
      {
        head: [110, 82],
        neck: [116, 98],
        hip: [130, 166],
        lShoulder: [114, 106],
        lElbow: [96, 138],
        lHand: [82, 171],
        rShoulder: [120, 108],
        rElbow: [102, 140],
        rHand: [88, 171],
        lKnee: [156, 120],
        lFoot: [172, 154],
        rKnee: [160, 123],
        rFoot: [176, 156],
      },
    ],
  },

  forearm_plank: {
    id: 'forearm_plank',
    label: 'Plank khuỷu tay',
    focusZone: 'core',
    cycleMs: 2400,
    heroProgress: 0.0,
    defaultTip: 'Chống khuỷu tay vuông góc vai, siết cơ bụng và mông giữ thẳng lưng-hông-chân.',
    poses: [
      {
        head: [216, 124],
        neck: [200, 128],
        hip: [130, 136],
        lShoulder: [192, 132],
        lElbow: [192, 169],
        lHand: [222, 169],
        rShoulder: [196, 134],
        rElbow: [196, 170],
        rHand: [226, 170],
        lKnee: [92, 153],
        lFoot: [52, 170],
        rKnee: [96, 154],
        rFoot: [56, 170],
      },
      {
        head: [216, 122],
        neck: [200, 126],
        hip: [130, 133],
        lShoulder: [192, 130],
        lElbow: [192, 169],
        lHand: [222, 169],
        rShoulder: [196, 132],
        rElbow: [196, 170],
        rHand: [226, 170],
        lKnee: [92, 151],
        lFoot: [52, 170],
        rKnee: [96, 152],
        rFoot: [56, 170],
      },
    ],
  },

  reverse_crunch: {
    id: 'reverse_crunch',
    label: 'Gập bụng ngược',
    focusZone: 'core',
    cycleMs: 1850,
    heroProgress: 0.5,
    defaultTip: 'Nằm ngửa đặt tay dọc thân, dùng cơ bụng dưới cuộn gối nhấc hông lên cao rồi hạ chậm.',
    poses: [
      {
        head: [62, 160],
        neck: [78, 164],
        hip: [134, 166],
        lShoulder: [84, 166],
        lElbow: [114, 170],
        lHand: [146, 171],
        rShoulder: [88, 167],
        rElbow: [118, 170],
        rHand: [150, 171],
        lKnee: [168, 138],
        lFoot: [200, 152],
        rKnee: [172, 140],
        rFoot: [204, 154],
      },
      {
        head: [62, 160],
        neck: [78, 164],
        hip: [126, 138],
        lShoulder: [84, 166],
        lElbow: [114, 170],
        lHand: [146, 171],
        rShoulder: [88, 167],
        rElbow: [118, 170],
        rHand: [150, 171],
        lKnee: [122, 94],
        lFoot: [154, 106],
        rKnee: [126, 96],
        rFoot: [158, 108],
      },
    ],
  },

  lying_leg_raises: {
    id: 'lying_leg_raises',
    label: 'Nằm nâng chân',
    focusZone: 'core',
    cycleMs: 2000,
    heroProgress: 0.45,
    defaultTip: 'Giữ lưng dưới áp sát thảm, nâng hai chân thẳng vuông góc 90° rồi hạ gần chạm sàn.',
    poses: [
      {
        head: [62, 160],
        neck: [78, 164],
        hip: [134, 166],
        lShoulder: [84, 166],
        lElbow: [114, 170],
        lHand: [146, 171],
        rShoulder: [88, 167],
        rElbow: [118, 170],
        rHand: [150, 171],
        lKnee: [180, 160],
        lFoot: [226, 152],
        rKnee: [184, 162],
        rFoot: [230, 154],
      },
      {
        head: [62, 160],
        neck: [78, 164],
        hip: [134, 166],
        lShoulder: [84, 166],
        lElbow: [114, 170],
        lHand: [146, 171],
        rShoulder: [88, 167],
        rElbow: [118, 170],
        rHand: [150, 171],
        lKnee: [136, 120],
        lFoot: [138, 72],
        rKnee: [141, 120],
        rFoot: [143, 72],
      },
    ],
  },

  pushup: {
    id: 'pushup',
    label: 'Chống đẩy cơ bản',
    focusZone: 'upper',
    cycleMs: 1850,
    heroProgress: 0.45,
    defaultTip: 'Giữ thân người thẳng từ đầu đến gót chân, siết bụng, hạ ngực sát thảm rồi đẩy mạnh lên.',
    poses: [
      {
        head: [218, 94],
        neck: [202, 102],
        hip: [132, 134],
        lShoulder: [194, 108],
        lElbow: [194, 140],
        lHand: [196, 171],
        rShoulder: [198, 110],
        rElbow: [198, 142],
        rHand: [200, 171],
        lKnee: [92, 152],
        lFoot: [52, 170],
        rKnee: [96, 153],
        rFoot: [56, 170],
      },
      {
        head: [220, 142],
        neck: [204, 146],
        hip: [132, 157],
        lShoulder: [194, 149],
        lElbow: [168, 135],
        lHand: [196, 171],
        rShoulder: [198, 151],
        rElbow: [172, 137],
        rHand: [200, 171],
        lKnee: [92, 164],
        lFoot: [52, 170],
        rKnee: [96, 165],
        rFoot: [56, 170],
      },
    ],
  },

  squat: {
    id: 'squat',
    label: 'Squat cơ bản',
    focusZone: 'lower',
    cycleMs: 2000,
    heroProgress: 0.5,
    defaultTip: 'Đẩy hông ra sau như ngồi ghế, giữ lưng thẳng và đầu gối mở theo hướng mũi chân.',
    poses: [
      {
        head: [142, 44],
        neck: [140, 60],
        hip: [138, 112],
        lShoulder: [138, 65],
        lElbow: [136, 92],
        lHand: [138, 114],
        rShoulder: [142, 65],
        rElbow: [140, 92],
        rHand: [142, 114],
        lKnee: [140, 143],
        lFoot: [140, 172],
        rKnee: [144, 143],
        rFoot: [144, 172],
      },
      {
        head: [156, 78],
        neck: [148, 92],
        hip: [110, 136],
        lShoulder: [146, 96],
        lElbow: [174, 96],
        lHand: [198, 90],
        rShoulder: [150, 98],
        rElbow: [178, 98],
        rHand: [202, 92],
        lKnee: [156, 138],
        lFoot: [142, 172],
        rKnee: [160, 138],
        rFoot: [146, 172],
      },
    ],
  },

  lunges: {
    id: 'lunges',
    label: 'Chùng chân (Lunges)',
    focusZone: 'lower',
    cycleMs: 2100,
    heroProgress: 0.5,
    defaultTip: 'Bước dài về trước và hạ trọng tâm thẳng đứng sao cho hai đầu gối tạo góc vuông 90°.',
    poses: [
      {
        head: [142, 44],
        neck: [140, 60],
        hip: [138, 112],
        lShoulder: [138, 65],
        lElbow: [132, 90],
        lHand: [138, 110],
        rShoulder: [142, 65],
        rElbow: [136, 90],
        rHand: [142, 110],
        lKnee: [138, 143],
        lFoot: [138, 172],
        rKnee: [143, 143],
        rFoot: [143, 172],
      },
      {
        head: [142, 68],
        neck: [140, 84],
        hip: [138, 134],
        lShoulder: [138, 89],
        lElbow: [128, 112],
        lHand: [138, 128],
        rShoulder: [142, 89],
        rElbow: [132, 112],
        rHand: [142, 128],
        lKnee: [178, 136],
        lFoot: [178, 172],
        rKnee: [124, 166],
        rFoot: [90, 170],
      },
    ],
  },

  // --- Category Fallbacks for Custom User Exercises ---
  generic_cardio: {
    id: 'generic_cardio',
    label: 'Cardio toàn thân',
    focusZone: 'cardio',
    cycleMs: 1200,
    heroProgress: 0.5,
    hasJumpShadow: true,
    defaultTip: 'Giữ nhịp thở đều, di chuyển linh hoạt và tiếp đất nhẹ nhàng.',
    poses: [], // populated below from jumping_jacks
  },
  generic_core: {
    id: 'generic_core',
    label: 'Tập cơ bụng / Core',
    focusZone: 'core',
    cycleMs: 2200,
    heroProgress: 0.0,
    defaultTip: 'Siết chặt cơ bụng, giữ cột sống trung lập và thở ra khi co cơ.',
    poses: [],
  },
  generic_upper: {
    id: 'generic_upper',
    label: 'Thân trên (Ngực / Vai / Tay)',
    focusZone: 'upper',
    cycleMs: 1900,
    heroProgress: 0.45,
    defaultTip: 'Kiểm soát tốc độ hạ xuống, siết cơ ngực và vai khi đẩy lên.',
    poses: [],
  },
  generic_lower: {
    id: 'generic_lower',
    label: 'Thân dưới (Chân / Mông)',
    focusZone: 'lower',
    cycleMs: 2000,
    heroProgress: 0.5,
    defaultTip: 'Giữ lưng thẳng, dồn lực đều gót chân và kiểm soát khớp gối.',
    poses: [],
  },
};

// Share clean base motion rigs for category fallbacks
EXERCISE_RIGS.generic_cardio.poses = EXERCISE_RIGS.jumping_jacks.poses;
EXERCISE_RIGS.generic_core.poses = EXERCISE_RIGS.forearm_plank.poses;
EXERCISE_RIGS.generic_upper.poses = EXERCISE_RIGS.pushup.poses;
EXERCISE_RIGS.generic_lower.poses = EXERCISE_RIGS.squat.poses;

function normalizeVietnamese(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Resolves the best illustration ID for an exercise or session item.
 * Works both with explicit `illustrationId` and legacy Firestore entries via Vietnamese/English name matching.
 */
export function resolveExerciseIllustration(input: {
  name: string;
  category?: ExerciseCategory;
  illustrationId?: ExerciseIllustrationId;
}): ExerciseIllustrationId {
  if (input.illustrationId && EXERCISE_RIGS[input.illustrationId]) {
    return input.illustrationId;
  }

  const n = normalizeVietnamese(input.name);

  if (n.includes('jumping jack') || n.includes('nhay dang tay')) return 'jumping_jacks';
  if (n.includes('lien suon') || n.includes('oblique')) return 'oblique_crunch';
  if (n.includes('da cheo') || n.includes('cross kick')) return 'squat_cross_kick';
  if (n.includes('nang cao goi') || n.includes('high knee')) return 'high_knees';
  if (n.includes('jumping squat') || n.includes('squat bat nhay') || n.includes('jump squat')) {
    return 'jumping_squat';
  }
  if (n.includes('quy goi') || n.includes('knee push')) return 'knee_pushup';
  if (n.includes('leo nui') || n.includes('mountain climber')) return 'mountain_climbers';
  if (n.includes('ngoi co goi') || n.includes('knee tuck')) return 'seated_knee_tucks';
  if (n.includes('plank') || n.includes('khuyu tay giu thang')) return 'forearm_plank';
  if (n.includes('gap bung nguoc') || n.includes('reverse crunch')) return 'reverse_crunch';
  if (n.includes('nam nang chan') || n.includes('leg raise')) return 'lying_leg_raises';
  if (n.includes('chong day') || n.includes('push up') || n.includes('pushup')) return 'pushup';
  if (n.includes('lunge') || n.includes('chung chan')) return 'lunges';
  if (n.includes('squat')) return 'squat';

  switch (input.category) {
    case 'Bụng':
      return 'generic_core';
    case 'Ngực':
    case 'Lưng':
    case 'Vai & Tay':
      return 'generic_upper';
    case 'Chân':
      return 'generic_lower';
    case 'Cardio':
    case 'Toàn thân':
    default:
      return 'generic_cardio';
  }
}

function easeInOutSine(t: number): number {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

function lerpPoint(a: Point2D, b: Point2D, t: number): Point2D {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

/**
 * Smoothly interpolates cyclic key poses at progress ∈ [0, 1).
 * For 2 poses (A, B), cycles smoothly A -> B -> A.
 * For N >= 3 poses, cycles smoothly P0 -> P1 -> ... -> P(N-1) -> P0.
 */
export function interpolatePose(poses: KeyPose[], progress: number): KeyPose {
  if (poses.length === 0) return STAND_HANDS_HEAD;
  if (poses.length === 1) return poses[0];

  const wrapped = ((progress % 1) + 1) % 1;
  const segments = poses.length;
  const scaled = wrapped * segments;
  const fromIdx = Math.floor(scaled) % segments;
  const toIdx = (fromIdx + 1) % segments;
  const localT = easeInOutSine(scaled - Math.floor(scaled));

  const a = poses[fromIdx];
  const b = poses[toIdx];

  return {
    head: lerpPoint(a.head, b.head, localT),
    neck: lerpPoint(a.neck, b.neck, localT),
    hip: lerpPoint(a.hip, b.hip, localT),
    lShoulder: lerpPoint(a.lShoulder, b.lShoulder, localT),
    lElbow: lerpPoint(a.lElbow, b.lElbow, localT),
    lHand: lerpPoint(a.lHand, b.lHand, localT),
    rShoulder: lerpPoint(a.rShoulder, b.rShoulder, localT),
    rElbow: lerpPoint(a.rElbow, b.rElbow, localT),
    rHand: lerpPoint(a.rHand, b.rHand, localT),
    lKnee: lerpPoint(a.lKnee, b.lKnee, localT),
    lFoot: lerpPoint(a.lFoot, b.lFoot, localT),
    rKnee: lerpPoint(a.rKnee, b.rKnee, localT),
    rFoot: lerpPoint(a.rFoot, b.rFoot, localT),
  };
}
