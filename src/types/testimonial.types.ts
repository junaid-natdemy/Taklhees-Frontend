export type TestimonialServiceIcon =
  | 'building'
  | 'users'
  | 'award'
  | 'briefcase'
  | 'shield'
  | 'file-check'
  | 'globe'
  | 'landmark'
  | 'check-circle';

export type TestimonialCountry = 'UAE' | 'INDIA' | 'BOTH';
export type TestimonialColumn = 1 | 2 | 3;
export type TestimonialSource = 'admin' | 'user';
export type TestimonialStatus = 'pending' | 'approved' | 'rejected';

export const TESTIMONIAL_ICON_OPTIONS: readonly {
  value: TestimonialServiceIcon;
  label: string;
}[] = [
  { value: 'building', label: 'Business Setup' },
  { value: 'users', label: 'PRO & Workforce' },
  { value: 'award', label: 'Golden Visa' },
  { value: 'briefcase', label: 'Corporate Advisory' },
  { value: 'shield', label: 'Family & Residency' },
  { value: 'file-check', label: 'Typing & Attestation' },
  { value: 'globe', label: 'Global Consulting' },
  { value: 'landmark', label: 'Government Clearances' },
  { value: 'check-circle', label: 'Verified Service' },
] as const;

export interface PublicTestimonial {
  id: number;
  name: string;
  role: string;
  quote: string;
  rating: number;
  icon: TestimonialServiceIcon;
  avatar: string;
  initials: string;
  country: TestimonialCountry;
  column: TestimonialColumn;
  display_order: number;
}

export interface AdminTestimonial extends PublicTestimonial {
  avatar_file?: string | null;
  avatar_path?: string;
  source: TestimonialSource;
  status: TestimonialStatus;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AdminTestimonialListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: AdminTestimonial[];
}

export interface AdminTestimonialListParams {
  page?: number;
  search?: string;
  column?: TestimonialColumn;
  source?: TestimonialSource;
  status?: TestimonialStatus;
  country?: TestimonialCountry;
  is_active?: boolean;
}

export interface AdminTestimonialSummary {
  total: number;
  admin_count: number;
  user_count: number;
  pending_count: number;
  user_pending_count: number;
  approved_count: number;
  column_counts: {
    '1': number;
    '2': number;
    '3': number;
  };
}

export interface AdminTestimonialPayload {
  name: string;
  role?: string;
  quote: string;
  rating: number;
  icon: TestimonialServiceIcon;
  country: TestimonialCountry;
  column: TestimonialColumn;
  source?: TestimonialSource;
  status: TestimonialStatus;
  display_order?: number;
  is_active: boolean;
  avatar_file?: File | null;
  remove_avatar?: boolean;
}

export interface PublicTestimonialSubmitPayload {
  name: string;
  role?: string;
  quote: string;
  rating: number;
  icon?: TestimonialServiceIcon;
  country?: 'UAE' | 'INDIA';
  avatar_file?: File | null;
  website?: string;
}

export interface PublicTestimonialSubmitResponse {
  id: number;
  status: TestimonialStatus;
  message: string;
}
