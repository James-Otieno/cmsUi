export interface CustomerResponse {
  id: string;
  custName: string;
  custAdd: string;
  custPhone: string;
  custEmail: string;
  custType: 'Silver' | 'Gold' | 'Diamond';
  discount: number;
  createdAt: string;
  updatedAt: string | null;
}

export interface CreateCustomerRequest {
  custName: string;
  custAdd: string;
  custPhone: string;
  custEmail: string;
  custType: string;
}
