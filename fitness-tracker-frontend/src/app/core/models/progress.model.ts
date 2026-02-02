export interface Progress {
  id?: number;
  userId: number;
  weight: number;
  calories: number;
  date: string;
  bmi?: number;
}

export interface ProgressAggregate {
  avgWeight: number;
  avgCalories: number;
  minWeight: number;
  maxWeight: number;
}
