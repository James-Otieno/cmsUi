import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { BehaviorSubject, catchError, filter, switchMap, take, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';
import { AuthResponse } from '../models/auth.model';

let isRefreshing = false;
const refreshSubject = new BehaviorSubject<AuthResponse | null>(null);

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const token = auth.getAccessToken();

  const authReq = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(authReq).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401 && !req.url.includes('/auth/')) {
        if (isRefreshing) {
          return refreshSubject.pipe(
            filter(t => t !== null),
            take(1),
            switchMap(newAuth => {
              const retried = req.clone({
                setHeaders: { Authorization: `Bearer ${newAuth!.accessToken}` },
              });
              return next(retried);
            })
          );
        }

        isRefreshing = true;
        refreshSubject.next(null);

        return auth.refreshToken().pipe(
          switchMap(newAuth => {
            isRefreshing = false;
            auth.storeTokens(newAuth);
            refreshSubject.next(newAuth);
            const retried = req.clone({
              setHeaders: { Authorization: `Bearer ${newAuth.accessToken}` },
            });
            return next(retried);
          }),
          catchError(refreshErr => {
            isRefreshing = false;
            auth.logout();
            router.navigate(['/login']);
            return throwError(() => refreshErr);
          })
        );
      }
      return throwError(() => err);
    })
  );
};
