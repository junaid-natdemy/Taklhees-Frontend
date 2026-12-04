export interface AdminUser {
  id: number;
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  is_staff: boolean;
  is_superuser: boolean;
}

export interface LoginResponse {
  ok: boolean;
  access: string;
  refresh?: string;
  user: AdminUser;
}

export interface MeResponse {
  authenticated: boolean;
  user: AdminUser;
}
