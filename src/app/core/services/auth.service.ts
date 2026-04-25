import { inject, Injectable, PLATFORM_ID, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { map, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse, LoginRequest, RegisterRequest } from '../models/auth.model';
import { ApiResponse } from '../models/api.model';

const ACCESS_KEY = 'cms_access_token';
const REFRESH_KEY = 'cms_refresh_token';
const USER_KEY = 'cms_user';

type StoredUser = Pick<AuthResponse, 'userId' | 'name' | 'email' | 'role'>;

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  private _user = signal<StoredUser | null>(this.isBrowser ? this.loadUser() : null);

  isAuthenticated = computed(() => this._user() !== null);
  isAdmin = computed(() => this._user()?.role === 'Admin');
  currentUser = this._user.asReadonly();

  private loadUser(): StoredUser | null {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  getAccessToken(): string | null {
    return this.isBrowser ? localStorage.getItem(ACCESS_KEY) : null;
  }

  getRefreshToken(): string | null {
    return this.isBrowser ? localStorage.getItem(REFRESH_KEY) : null;
  }

  storeTokens(auth: AuthResponse): void {
    if (!this.isBrowser) return;
    localStorage.setItem(ACCESS_KEY, auth.accessToken);
    localStorage.setItem(REFRESH_KEY, auth.refreshToken);
    const user: StoredUser = { userId: auth.userId, name: auth.name, email: auth.email, role: auth.role };
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    this._user.set(user);
  }

  login(body: LoginRequest) {
    return this.http.post<ApiResponse<AuthResponse>>(`${environment.apiUrl}/auth/login`, body).pipe(
      tap(res => this.storeTokens(res.data)),
      map(res => res.data)
    );
  }

  register(body: RegisterRequest) {
    return this.http.post<ApiResponse<AuthResponse>>(`${environment.apiUrl}/auth/register`, body).pipe(
      tap(res => this.storeTokens(res.data)),
      map(res => res.data)
    );
  }

  refreshToken() {
    const refreshToken = this.getRefreshToken();
    return this.http.post<ApiResponse<AuthResponse>>(`${environment.apiUrl}/auth/refresh`, { refreshToken }).pipe(
      map(res => res.data)
    );
  }

  logout(): void {
    const refreshToken = this.getRefreshToken();
    if (refreshToken) {
      this.http.post<ApiResponse<null>>(`${environment.apiUrl}/auth/logout`, { refreshToken }).subscribe();
    }
    if (this.isBrowser) {
      localStorage.removeItem(ACCESS_KEY);
      localStorage.removeItem(REFRESH_KEY);
      localStorage.removeItem(USER_KEY);
    }
    this._user.set(null);
  }
}
