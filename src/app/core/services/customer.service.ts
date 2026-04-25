import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CustomerResponse, CreateCustomerRequest } from '../models/customer.model';
import { ApiResponse } from '../models/api.model';

@Injectable({ providedIn: 'root' })
export class CustomerService {
  private http = inject(HttpClient);

  private _customers = signal<CustomerResponse[]>([]);
  private _loading = signal(false);

  customers = this._customers.asReadonly();
  loading = this._loading.asReadonly();

  getCustomers(params?: { search?: string; custType?: string }) {
    this._loading.set(true);
    let url = `${environment.apiUrl}/customers`;
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.custType) query.set('custType', params.custType);
    if (query.toString()) url += `?${query}`;

    return this.http.get<ApiResponse<CustomerResponse[]>>(url).pipe(
      map(res => res.data),
      tap(data => {
        this._customers.set(data);
        this._loading.set(false);
      })
    );
  }

  getCustomer(id: string) {
    return this.http.get<ApiResponse<CustomerResponse>>(`${environment.apiUrl}/customers/${id}`).pipe(
      map(res => res.data)
    );
  }

  createCustomer(body: CreateCustomerRequest) {
    return this.http.post<ApiResponse<CustomerResponse>>(`${environment.apiUrl}/customers`, body).pipe(
      map(res => res.data),
      tap(customer => this._customers.update(list => [customer, ...list]))
    );
  }

  updateCustomer(id: string, body: CreateCustomerRequest) {
    return this.http.put<ApiResponse<CustomerResponse>>(`${environment.apiUrl}/customers/${id}`, body).pipe(
      map(res => res.data),
      tap(updated => this._customers.update(list => list.map(c => c.id === id ? updated : c)))
    );
  }

  deleteCustomer(id: string) {
    return this.http.delete<ApiResponse<null>>(`${environment.apiUrl}/customers/${id}`).pipe(
      tap(() => this._customers.update(list => list.filter(c => c.id !== id)))
    );
  }
}
