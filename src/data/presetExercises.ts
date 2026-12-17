import type { ExerciseCategory } from '../types/workout';

export interface PresetExerciseInput {
  name: string;
  workDuration: number;
  restBetweenSets: number;
  sets: number;
  reps: number;
  category: ExerciseCategory;
  notes: string;
}

export const PRESET_EXERCISES: PresetExerciseInput[] = [
  {
    name: 'Chống đẩy (Push-up)',
    workDuration: 40,
    restBetweenSets: 20,
    sets: 3,
    reps: 15,
    category: 'Ngực',
    notes: 'Giữ thân người thẳng từ đầu đến gót chân, hạ ngực gần chạm sàn.',
  },
  {
    name: 'Squat cơ bản',
    workDuration: 45,
    restBetweenSets: 20,
    sets: 3,
    reps: 20,
    category: 'Chân',
    notes: 'Mở mũi chân nhẹ ra ngoài, đẩy hông ra sau và giữ lưng thẳng.',
  },
  {
    name: 'Plank giữ thẳng',
    workDuration: 45,
    restBetweenSets: 20,
    sets: 3,
    reps: 1,
    category: 'Bụng',
    notes: 'Siết cơ bụng và mông, không để võng lưng dưới.',
  },
  {
    name: 'Jumping Jacks',
    workDuration: 40,
    restBetweenSets: 15,
    sets: 3,
    reps: 30,
    category: 'Cardio',
    notes: 'Bật nhảy nhịp nhàng, đáp bằng mũi chân để giảm chấn động khớp gối.',
  },
  {
    name: 'Chùng chân (Lunges)',
    workDuration: 45,
    restBetweenSets: 20,
    sets: 3,
    reps: 16,
    category: 'Chân',
    notes: 'Bước dài luân phiên hai chân, đầu gối tạo góc 90 độ.',
  },
  {
    name: 'Leo núi (Mountain Climbers)',
    workDuration: 35,
    restBetweenSets: 20,
    sets: 3,
    reps: 24,
    category: 'Cardio',
    notes: 'Giữ vai thẳng trên cổ tay, kéo gối liên tục về phía ngực.',
  },
  {
    name: 'Gập bụng đạp xe (Bicycle Crunch)',
    workDuration: 40,
    restBetweenSets: 15,
    sets: 3,
    reps: 20,
    category: 'Bụng',
    notes: 'Xoay thân trên chậm rãi, khuỷu tay hướng về đầu gối đối diện.',
  },
  {
    name: 'Nâng hông (Glute Bridge)',
    workDuration: 40,
    restBetweenSets: 15,
    sets: 3,
    reps: 18,
    category: 'Lưng',
    notes: 'Đẩy hông lên cao bằng gót chân, siết chặt cơ mông ở đỉnh.',
  },
  {
    name: 'Chống đẩy tay sau (Tricep Dips)',
    workDuration: 35,
    restBetweenSets: 20,
    sets: 3,
    reps: 12,
    category: 'Vai & Tay',
    notes: 'Dùng mép ghế chắc chắn, giữ khuỷu tay khép sát ra phía sau.',
  },
  {
    name: 'Burpees toàn thân',
    workDuration: 35,
    restBetweenSets: 25,
    sets: 3,
    reps: 10,
    category: 'Toàn thân',
    notes: 'Giữ nhịp thở đều, có thể bước chân thay vì bật nhảy nếu mới bắt đầu.',
  },
];
