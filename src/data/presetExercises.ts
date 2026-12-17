import type { ExerciseCategory, SessionExerciseItem } from '../types/workout';

export interface PresetExerciseInput {
  name: string;
  workDuration: number;
  restBetweenSets: number;
  sets: number;
  reps: number;
  category: ExerciseCategory;
  notes: string;
}

export interface PresetRoutineTemplate {
  id: string;
  name: string;
  sourceLabel: string;
  description: string;
  restBetweenExercises: number;
  items: Omit<SessionExerciseItem, 'uid'>[];
}

export const PRESET_EXERCISES: PresetExerciseInput[] = [
  // Video 2: Top 5 Bài Cardio Hiệu Quả Tại Nhà (@phukientienich6886)
  {
    name: 'Jumping Jack (Nhảy dang tay)',
    workDuration: 45,
    restBetweenSets: 15,
    sets: 5,
    reps: 35,
    category: 'Cardio',
    notes: 'Bật nhảy mở rộng tay chân liên tục, tiếp đất nhẹ bằng mũi chân để giảm chấn động khớp gối.',
  },
  {
    name: 'Gập chân liên sườn (Standing Oblique Crunch)',
    workDuration: 45,
    restBetweenSets: 15,
    sets: 5,
    reps: 24,
    category: 'Bụng',
    notes: 'Đặt hai tay sau đầu, nâng cao gối sang ngang chạm khuỷu tay cùng bên, siết chặt cơ liên sườn.',
  },
  {
    name: 'Squat đá chéo chân (Squat Cross Kick)',
    workDuration: 45,
    restBetweenSets: 15,
    sets: 5,
    reps: 20,
    category: 'Chân',
    notes: 'Hạ Squat giữ lưng thẳng, đứng lên co gối đá chéo hướng khuỷu tay đối diện luân phiên hai bên.',
  },
  {
    name: 'Nâng cao gối (High Knees)',
    workDuration: 45,
    restBetweenSets: 15,
    sets: 5,
    reps: 40,
    category: 'Cardio',
    notes: 'Chạy tại chỗ nâng gối cao ngang hông, kết hợp đánh tay nhanh nhịp nhàng đốt mỡ toàn thân.',
  },
  {
    name: 'Jumping Squat (Squat bật nhảy)',
    workDuration: 45,
    restBetweenSets: 15,
    sets: 5,
    reps: 18,
    category: 'Chân',
    notes: 'Hạ Squat sâu rồi bật nhảy thẳng lên, tiếp đất êm bằng mũi chân và hạ ngay vào nhịp Squat kế tiếp.',
  },

  // Video 1: Tập Toàn Thân Cho Người Mới — Ngày 1 (@disancuavinh)
  {
    name: 'Chống đẩy quỳ gối (Knee Push-up)',
    workDuration: 35,
    restBetweenSets: 25,
    sets: 3,
    reps: 10,
    category: 'Ngực',
    notes: '8–12 cái/lượt. Quỳ gối trên thảm, giữ lưng thẳng từ đầu tới gối, hạ ngực có kiểm soát.',
  },

  // Video 3: Tập Bụng Dưới Cường Độ Cao (@suckhoecuaban1405)
  {
    name: 'Leo núi (Mountain Climbers)',
    workDuration: 30,
    restBetweenSets: 15,
    sets: 3,
    reps: 25,
    category: 'Cardio',
    notes: 'Chống tay tư thế plank cao, kéo đầu gối luân phiên hướng về ngực, giữ vai ổn định và siết bụng dưới.',
  },
  {
    name: 'Ngồi co gối (Seated Knee Tucks)',
    workDuration: 30,
    restBetweenSets: 15,
    sets: 3,
    reps: 15,
    category: 'Bụng',
    notes: 'Ngồi tựa nhẹ hai tay ra sau sàn, duỗi thẳng chân không chạm đất rồi co gối kéo về ngực siết bụng dưới.',
  },
  {
    name: 'Plank khuỷu tay (Forearm Plank)',
    workDuration: 30,
    restBetweenSets: 20,
    sets: 3,
    reps: 1,
    category: 'Bụng',
    notes: 'Chống khuỷu tay vuông góc vai, giữ thân người thẳng tắp từ vai đến gót chân, không võng lưng.',
  },
  {
    name: 'Gập bụng ngược (Reverse Crunch)',
    workDuration: 30,
    restBetweenSets: 15,
    sets: 3,
    reps: 15,
    category: 'Bụng',
    notes: 'Nằm ngửa tay đặt dọc thân, cuộn gối và nhấc hông lên cao rồi hạ chân chậm có kiểm soát.',
  },
  {
    name: 'Nằm nâng chân (Lying Leg Raises)',
    workDuration: 30,
    restBetweenSets: 15,
    sets: 3,
    reps: 15,
    category: 'Bụng',
    notes: 'Nằm ngửa giữ hai chân thẳng khép sát, nâng vuông góc 90 độ rồi hạ xuống gần sát sàn không chạm đất.',
  },

  // Bài tập nền tảng bổ trợ tại nhà
  {
    name: 'Chống đẩy cơ bản (Push-up)',
    workDuration: 40,
    restBetweenSets: 20,
    sets: 3,
    reps: 15,
    category: 'Ngực',
    notes: 'Giữ thân người thẳng từ đầu đến gót chân, hạ ngực gần chạm sàn rồi đẩy mạnh lên.',
  },
  {
    name: 'Squat cơ bản',
    workDuration: 45,
    restBetweenSets: 20,
    sets: 3,
    reps: 20,
    category: 'Chân',
    notes: 'Mở mũi chân nhẹ ra ngoài, đẩy hông ra sau và giữ lưng thẳng suốt động tác.',
  },
  {
    name: 'Chùng chân (Lunges)',
    workDuration: 45,
    restBetweenSets: 20,
    sets: 3,
    reps: 16,
    category: 'Chân',
    notes: 'Bước dài luân phiên hai chân, giữ gối tạo góc 90 độ và lưng thẳng.',
  },
];

export const PRESET_ROUTINES: PresetRoutineTemplate[] = [
  {
    id: 'preset_beginner_day1',
    name: 'Toàn thân cho người mới — Ngày 1',
    sourceLabel: 'Video @disancuavinh • 12–18 phút',
    description: '4 bài nền tảng × 3 lượt nhẹ nhàng giúp làm quen nhịp tập hằng ngày, nghỉ chuyển bài 60s.',
    restBetweenExercises: 60,
    items: [
      {
        exerciseId: 'preset_jumping_jack_beginner',
        name: 'Nhảy dang tay (Jumping Jacks)',
        workDuration: 30,
        restBetweenSets: 20,
        sets: 3,
        reps: 15,
        category: 'Cardio',
      },
      {
        exerciseId: 'preset_knee_pushup',
        name: 'Chống đẩy quỳ gối',
        workDuration: 35,
        restBetweenSets: 25,
        sets: 3,
        reps: 10,
        category: 'Ngực',
      },
      {
        exerciseId: 'preset_plank_beginner',
        name: 'Chống khuỷu tay giữ thẳng người (Plank)',
        workDuration: 30,
        restBetweenSets: 25,
        sets: 3,
        reps: 1,
        category: 'Bụng',
      },
      {
        exerciseId: 'preset_mountain_climber_beginner',
        name: 'Leo núi tại chỗ',
        workDuration: 35,
        restBetweenSets: 25,
        sets: 3,
        reps: 25,
        category: 'Cardio',
      },
    ],
  },
  {
    id: 'preset_cardio_top5',
    name: 'Top 5 Bài Cardio Đốt Mỡ Tại Nhà',
    sourceLabel: 'Video @phukientienich6886 • 5 set (45s/15s)',
    description: '5 bài Cardio toàn thân cường độ cao, mỗi bài 5 set (tập 45s nghỉ 15s), nghỉ chuyển bài 30s.',
    restBetweenExercises: 30,
    items: [
      {
        exerciseId: 'preset_cardio_jumping_jack',
        name: 'Jumping Jack',
        workDuration: 45,
        restBetweenSets: 15,
        sets: 5,
        reps: 35,
        category: 'Cardio',
      },
      {
        exerciseId: 'preset_cardio_oblique',
        name: 'Gập chân liên sườn',
        workDuration: 45,
        restBetweenSets: 15,
        sets: 5,
        reps: 24,
        category: 'Bụng',
      },
      {
        exerciseId: 'preset_cardio_squat_kick',
        name: 'Squat đá chéo chân',
        workDuration: 45,
        restBetweenSets: 15,
        sets: 5,
        reps: 20,
        category: 'Chân',
      },
      {
        exerciseId: 'preset_cardio_high_knees',
        name: 'Nâng cao gối',
        workDuration: 45,
        restBetweenSets: 15,
        sets: 5,
        reps: 40,
        category: 'Cardio',
      },
      {
        exerciseId: 'preset_cardio_jumping_squat',
        name: 'Jumping Squat',
        workDuration: 45,
        restBetweenSets: 15,
        sets: 5,
        reps: 18,
        category: 'Chân',
      },
    ],
  },
  {
    id: 'preset_lower_abs_hiit',
    name: 'Tập Bụng Dưới Cường Độ Cao (5 bài × 30s)',
    sourceLabel: 'Video @suckhoecuaban1405 • Liên hoàn 30s',
    description: 'Chuỗi 5 bài tập bụng dưới cường độ cao, mỗi bài 30s, nghỉ chuyển bài 10s (có thể lặp nhiều vòng).',
    restBetweenExercises: 10,
    items: [
      {
        exerciseId: 'preset_abs_climber',
        name: 'Leo núi (Mountain Climbers)',
        workDuration: 30,
        restBetweenSets: 10,
        sets: 1,
        reps: 25,
        category: 'Bụng',
      },
      {
        exerciseId: 'preset_abs_seated_tuck',
        name: 'Ngồi co gối (Seated Knee Tucks)',
        workDuration: 30,
        restBetweenSets: 10,
        sets: 1,
        reps: 15,
        category: 'Bụng',
      },
      {
        exerciseId: 'preset_abs_plank',
        name: 'Plank khuỷu tay',
        workDuration: 30,
        restBetweenSets: 10,
        sets: 1,
        reps: 1,
        category: 'Bụng',
      },
      {
        exerciseId: 'preset_abs_reverse_crunch',
        name: 'Gập bụng ngược (Reverse Crunch)',
        workDuration: 30,
        restBetweenSets: 10,
        sets: 1,
        reps: 15,
        category: 'Bụng',
      },
      {
        exerciseId: 'preset_abs_leg_raise',
        name: 'Nằm nâng chân (Lying Leg Raises)',
        workDuration: 30,
        restBetweenSets: 10,
        sets: 1,
        reps: 15,
        category: 'Bụng',
      },
    ],
  },
];
