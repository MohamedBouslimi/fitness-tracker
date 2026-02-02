import { Exercise } from './exercise.model';

export interface Workout {
  id?: number;
  userId: number;
  type: string;
  duration: number;
  calories: number;
  date: string;
  exercises?: Exercise[];
}

export const WORKOUT_TYPES = [
  'Running',
  'Cycling',
  'Swimming',
  'Weight Training',
  'Yoga',
  'HIIT',
  'Walking',
  'Stretching',
  'Boxing',
  'Dance',
  'Other'
] as const;
