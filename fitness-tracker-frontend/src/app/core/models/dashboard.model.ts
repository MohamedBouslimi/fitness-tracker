export interface DashboardSummary {
  totalWorkouts: number;
  totalCalories: number;
  totalDuration: number;
  workoutsByType: { [key: string]: number };
}
