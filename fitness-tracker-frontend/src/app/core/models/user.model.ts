export type UserRole = 'USER' | 'TRAINER' | 'ADMIN';

export interface User {
  id?: number;
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  trainerRequested?: boolean;
  assignedUserIds?: string; // Comma-separated user IDs for trainers
}

export const USER_ROLES = ['USER', 'TRAINER', 'ADMIN'] as const;

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
}

export interface TrainerRequest {
  id: number;
  name: string;
  email: string;
  trainerRequested: boolean;
}
