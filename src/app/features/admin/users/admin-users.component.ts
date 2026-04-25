import { Component, inject, signal, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { UserService } from '../../../core/services/user.service';
import { ToastService } from '../../../shared/services/toast.service';
import { ApiError } from '../../../core/models/api.model';

@Component({
  selector: 'app-admin-users',
  imports: [DatePipe],
  templateUrl: './admin-users.component.html',
  styleUrl: './admin-users.component.css',
})
export class AdminUsersComponent implements OnInit {
  userService = inject(UserService);
  private toastService = inject(ToastService);

  promotingId = signal<string | null>(null);

  ngOnInit(): void {
    this.userService.getUsers().subscribe();
  }

  promote(id: string): void {
    this.promotingId.set(id);
    this.userService.promoteUser(id).subscribe({
      next: updated => {
        this.promotingId.set(null);
        this.toastService.success(`${updated.name} promoted to Admin.`);
      },
      error: (err: HttpErrorResponse) => {
        this.promotingId.set(null);
        const body = err.error as ApiError;
        this.toastService.error(body?.message ?? 'Could not promote user.');
      },
    });
  }
}
