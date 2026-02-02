export interface Exercise {
  id?: number;
  name: string;
  sets: number;
  reps: number;
  weight: number;
  duration?: number;
  workoutId?: number;
}

export const EXERCISE_TYPES = [
  'Bench Press',
  'Squat',
  'Deadlift',
  'Pull-ups',
  'Push-ups',
  'Lunges',
  'Plank',
  'Burpees',
  'Bicep Curls',
  'Tricep Dips',
  'Shoulder Press',
  'Leg Press',
  'Lat Pulldown',
  'Rowing',
  'Crunches',
  'Other'
] as const;
