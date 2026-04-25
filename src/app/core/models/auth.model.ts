export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  userId: string;
  name: string;
  email: string;
  role: 'Admin' | 'User';
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  phone: string;
  gender: 'Male' | 'Female' | 'Other';
  password: string;
}

export interface RefreshRequest {
  refreshToken: string;
}
