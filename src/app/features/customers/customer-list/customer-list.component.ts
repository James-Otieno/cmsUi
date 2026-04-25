import { Component, inject, signal, OnInit, DestroyRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { CustomerService } from '../../../core/services/customer.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../shared/services/toast.service';
import { ApiError } from '../../../core/models/api.model';

@Component({
  selector: 'app-customer-list',
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './customer-list.component.html',
  styleUrl: './customer-list.component.css',
})
export class CustomerListComponent implements OnInit {
  customerService = inject(CustomerService);
  authService = inject(AuthService);
  private toastService = inject(ToastService);
  private destroyRef = inject(DestroyRef);

  confirmDeleteId = signal<string | null>(null);
  deletingId = signal<string | null>(null);

  searchControl = new FormControl('');
  typeControl = new FormControl('');

  ngOnInit(): void {
    this.loadCustomers();

    this.searchControl.valueChanges.pipe(
      debounceTime(400),
      distinctUntilChanged(),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(() => this.loadCustomers());

    this.typeControl.valueChanges.pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(() => this.loadCustomers());
  }

  loadCustomers(): void {
    this.customerService.getCustomers({
      search: this.searchControl.value || undefined,
      custType: this.typeControl.value || undefined,
    }).subscribe();
  }

  shortId(id: string): string {
    return id.substring(0, 8) + '…';
  }

  requestDelete(id: string): void {
    this.confirmDeleteId.set(id);
  }

  cancelDelete(): void {
    this.confirmDeleteId.set(null);
  }

  confirmDelete(): void {
    const id = this.confirmDeleteId();
    if (!id) return;
    this.confirmDeleteId.set(null);
    this.deletingId.set(id);

    this.customerService.deleteCustomer(id).subscribe({
      next: () => {
        this.deletingId.set(null);
        this.toastService.success('Customer deleted.');
      },
      error: (err: HttpErrorResponse) => {
        this.deletingId.set(null);
        const body = err.error as ApiError;
        this.toastService.error(body?.message ?? 'Could not delete customer.');
      },
    });
  }

  typeClass(type: string): string {
    return type.toLowerCase();
  }
}
