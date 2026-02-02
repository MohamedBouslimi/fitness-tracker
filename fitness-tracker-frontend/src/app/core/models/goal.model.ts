export interface Goal {
  id?: number;
  userId: number;
  targetWeight: number;
  workoutsPerWeek: number;
  status: 'IN_PROGRESS' | 'ACHIEVED';
}
