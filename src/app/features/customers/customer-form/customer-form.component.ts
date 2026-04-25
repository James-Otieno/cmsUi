import { Component, inject, signal, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { CustomerService } from '../../../core/services/customer.service';
import { ToastService } from '../../../shared/services/toast.service';
import { CreateCustomerRequest } from '../../../core/models/customer.model';
import { ApiError } from '../../../core/models/api.model';

@Component({
  selector: 'app-customer-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './customer-form.component.html',
  styleUrl: './customer-form.component.css',
})
export class CustomerFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private customerService = inject(CustomerService);
  private toastService = inject(ToastService);

  isEditing = signal(false);
  loading = signal(false);
  submitting = signal(false);
  serverErrors = signal<string[]>([]);

  customerId: string | null = null;

  form = this.fb.group({
    custName:  ['', [Validators.required, Validators.maxLength(150)]],
    custAdd:   ['', [Validators.required, Validators.maxLength(300)]],
    custPhone: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
    custEmail: ['', [Validators.required, Validators.email]],
    custType:  ['', Validators.required],
  });

  get custName()  { return this.form.controls.custName; }
  get custAdd()   { return this.form.controls.custAdd; }
  get custPhone() { return this.form.controls.custPhone; }
  get custEmail() { return this.form.controls.custEmail; }
  get custType()  { return this.form.controls.custType; }

  ngOnInit(): void {
    this.customerId = this.route.snapshot.paramMap.get('id');
    if (!this.customerId) return;

    this.isEditing.set(true);
    this.loading.set(true);

    this.customerService.getCustomer(this.customerId).subscribe({
      next: c => {
        this.form.patchValue(c);
        this.loading.set(false);
      },
      error: () => {
        this.toastService.error('Customer not found.');
        this.router.navigate(['/customers']);
      },
    });
  }

  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.submitting.set(true);
    this.serverErrors.set([]);

    const payload = this.form.value as CreateCustomerRequest;
    const request$ = this.customerId
      ? this.customerService.updateCustomer(this.customerId, payload)
      : this.customerService.createCustomer(payload);

    request$.subscribe({
      next: () => {
        this.toastService.success(this.isEditing() ? 'Customer updated.' : 'Customer created.');
        this.router.navigate(['/customers']);
      },
      error: (err: HttpErrorResponse) => {
        this.submitting.set(false);
        const body = err.error as ApiError;
        this.serverErrors.set(
          body?.errors?.length ? body.errors : [body?.message ?? 'Something went wrong.']
        );
      },
    });
  }
}
