import { Component, inject, signal, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { UserService } from '../../core/services/user.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../shared/services/toast.service';
import { UserResponse } from '../../core/models/user.model';
import { ApiError } from '../../core/models/api.model';
import { getUserPhotoUrl } from '../../core/utils/image.utils';

@Component({
  selector: 'app-profile',
  imports: [DatePipe],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css',
})
export class ProfileComponent implements OnInit {
  private userService = inject(UserService);
  authService = inject(AuthService);
  private toastService = inject(ToastService);

  user = signal<UserResponse | null>(null);
  loading = signal(true);
  photoPreview = signal<string | null>(null);
  uploadingPhoto = signal(false);

  ngOnInit(): void {
    this.userService.getMe().subscribe({
      next: u => {
        this.user.set(u);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  getPhotoUrl(photoUrl: string | null | undefined): string | null {
    return getUserPhotoUrl(photoUrl);
  }

  get initials(): string {
    const name = this.user()?.name ?? this.authService.currentUser()?.name ?? '';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  }

  onPhotoSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = e => this.photoPreview.set(e.target?.result as string);
    reader.readAsDataURL(file);

    this.uploadPhoto(file);
  }

  private uploadPhoto(file: File): void {
    const userId = this.authService.currentUser()?.userId;
    if (!userId) return;
    this.uploadingPhoto.set(true);

    this.userService.uploadPhoto(userId, file).subscribe({
      next: updated => {
        this.user.set(updated);
        this.uploadingPhoto.set(false);
        this.toastService.success('Profile photo updated.');
      },
      error: (err: HttpErrorResponse) => {
        this.uploadingPhoto.set(false);
        const body = err.error as ApiError;
        this.toastService.error(body?.message ?? 'Could not upload photo.');
      },
    });
  }
}
