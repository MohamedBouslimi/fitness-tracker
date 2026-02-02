import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const userId = authService.getUserId();

  if (userId) {
    const clonedReq = req.clone({
      setHeaders: {
        'X-User-Id': String(userId)
      }
    });
    return next(clonedReq);
  }

  return next(req);
};
