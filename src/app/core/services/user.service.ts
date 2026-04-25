import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { UserResponse } from '../models/user.model';
import { ApiResponse } from '../models/api.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private http = inject(HttpClient);

  private _users = signal<UserResponse[]>([]);
  loading = signal(false);

  users = this._users.asReadonly();

  getMe() {
    return this.http.get<ApiResponse<UserResponse>>(`${environment.apiUrl}/users/me`).pipe(
      map(res => res.data)
    );
  }

  uploadPhoto(userId: string, file: File) {
    const fd = new FormData();
    fd.append('photo', file);
    return this.http.post<ApiResponse<UserResponse>>(`${environment.apiUrl}/users/${userId}/photo`, fd).pipe(
      map(res => res.data)
    );
  }

  getUsers() {
    this.loading.set(true);
    return this.http.get<ApiResponse<UserResponse[]>>(`${environment.apiUrl}/users`).pipe(
      map(res => res.data),
      tap(data => {
        this._users.set(data);
        this.loading.set(false);
      })
    );
  }

  promoteUser(id: string) {
    return this.http.put<ApiResponse<UserResponse>>(`${environment.apiUrl}/users/${id}/promote`, {}).pipe(
      map(res => res.data),
      tap(updated => this._users.update(list => list.map(u => u.id === id ? updated : u)))
    );
  }
}
