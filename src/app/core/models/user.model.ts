export interface UserResponse {
  id: string;
  name: string;
  email: string;
  phone: string;
  gender: string;
  photoUrl: string | null;
  role: 'Admin' | 'User';
  createdAt: string;
}
