export interface Meal {
  id?: number;
  userId: number;
  name: string;
  calories: number;
  date: string;
}

export const MEAL_CATEGORIES = [
  'Breakfast',
  'Lunch',
  'Dinner',
  'Snack',
  'Pre-Workout',
  'Post-Workout',
  'Other'
] as const;
