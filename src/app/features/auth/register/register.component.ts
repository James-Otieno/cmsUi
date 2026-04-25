import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../../core/services/auth.service';
import { ApiError } from '../../../core/models/api.model';
import { RegisterRequest } from '../../../core/models/auth.model';

function passwordValidator(control: AbstractControl): ValidationErrors | null {
  const val = control.value as string;
  if (!val) return null;
  const errors: ValidationErrors = {};
  if (val.length < 8) errors['minLength'] = true;
  if (!/[A-Z]/.test(val)) errors['uppercase'] = true;
  if (!/[0-9]/.test(val)) errors['digit'] = true;
  return Object.keys(errors).length ? errors : null;
}

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  submitting = signal(false);
  serverErrors = signal<string[]>([]);

  form = this.fb.group({
    name:     ['', [Validators.required, Validators.maxLength(150)]],
    email:    ['', [Validators.required, Validators.email]],
    phone:    ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
    gender:   ['', Validators.required],
    password: ['', [Validators.required, passwordValidator]],
  });

  get name()     { return this.form.controls.name; }
  get email()    { return this.form.controls.email; }
  get phone()    { return this.form.controls.phone; }
  get gender()   { return this.form.controls.gender; }
  get password() { return this.form.controls.password; }

  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.submitting.set(true);
    this.serverErrors.set([]);

    this.auth.register(this.form.value as RegisterRequest).subscribe({
      next: () => this.router.navigate(['/customers']),
      error: (err: HttpErrorResponse) => {
        this.submitting.set(false);
        const body = err.error as ApiError;
        this.serverErrors.set(
          body?.errors?.length ? body.errors : [body?.message ?? 'Registration failed.']
        );
      },
    });
  }
}
