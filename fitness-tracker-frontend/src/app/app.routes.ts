import { Routes } from '@angular/router';
import { authGuard, adminGuard, guestGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  },
  // Auth routes (guest only)
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent),
    canActivate: [guestGuard]
  },
  {
    path: 'register',
    loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent),
    canActivate: [guestGuard]
  },
  // Protected routes
  {
    path: 'dashboard',
    loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
    canActivate: [authGuard]
  },
  {
    path: 'workouts',
    loadComponent: () => import('./features/workouts/workout-list/workout-list.component').then(m => m.WorkoutListComponent),
    canActivate: [authGuard]
  },
  {
    path: 'workouts/add',
    loadComponent: () => import('./features/workouts/workout-form/workout-form.component').then(m => m.WorkoutFormComponent),
    canActivate: [authGuard]
  },
  {
    path: 'workouts/:id/exercises',
    loadComponent: () => import('./features/exercises/exercise-list/exercise-list.component').then(m => m.ExerciseListComponent),
    canActivate: [authGuard]
  },
  {
    path: 'meals',
    loadComponent: () => import('./features/meals/meal-list/meal-list.component').then(m => m.MealListComponent),
    canActivate: [authGuard]
  },
  {
    path: 'meals/add',
    loadComponent: () => import('./features/meals/meal-form/meal-form.component').then(m => m.MealFormComponent),
    canActivate: [authGuard]
  },
  {
    path: 'goals',
    loadComponent: () => import('./features/goals/goal-list/goal-list.component').then(m => m.GoalListComponent),
    canActivate: [authGuard]
  },
  {
    path: 'goals/add',
    loadComponent: () => import('./features/goals/goal-form/goal-form.component').then(m => m.GoalFormComponent),
    canActivate: [authGuard]
  },
  {
    path: 'progress',
    loadComponent: () => import('./features/progress/progress-list/progress-list.component').then(m => m.ProgressListComponent),
    canActivate: [authGuard]
  },
  {
    path: 'progress/add',
    loadComponent: () => import('./features/progress/progress-form/progress-form.component').then(m => m.ProgressFormComponent),
    canActivate: [authGuard]
  },
  // Admin routes
  {
    path: 'users',
    loadComponent: () => import('./features/users/user-list/user-list.component').then(m => m.UserListComponent),
    canActivate: [authGuard, adminGuard]
  },
  {
    path: 'users/add',
    loadComponent: () => import('./features/users/user-form/user-form.component').then(m => m.UserFormComponent),
    canActivate: [authGuard, adminGuard]
  },
  {
    path: '**',
    redirectTo: 'dashboard'
  }
];
