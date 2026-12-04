import type {
  BranchImageFraming,
  BranchServiceItem,
} from '@/features/branches/branches-data';

export type BranchCountry = 'UAE' | 'INDIA' | 'BOTH';

export interface AdminBranch {
  id: number;
  name: string;
  slug: string;
  sequence_number: number;
  country: BranchCountry;
  location_label: string;
  description: string;
  phone: string;
  email: string;
  address: string;
  working_hours: string;
  google_maps_url: string;
  image: string;
  image_file: string | null;
  image_path: string;
  hero_image_path: string;
  hero_image_position: string;
  image_framing?: BranchImageFraming;
  services: BranchServiceItem[];
  is_featured: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AdminBranchListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: AdminBranch[];
}

export interface AdminBranchListParams {
  page?: number;
  search?: string;
  country?: BranchCountry;
  is_featured?: boolean;
  is_active?: boolean;
}

export interface AdminBranchPayload {
  name: string;
  slug?: string;
  sequence_number: number;
  country: BranchCountry;
  location_label?: string;
  description?: string;
  phone?: string;
  email?: string;
  address?: string;
  working_hours?: string;
  google_maps_url?: string;
  hero_image_position?: string;
  image_framing?: BranchImageFraming;
  image_file?: File | null;
  services?: BranchServiceItem[];
  is_featured: boolean;
  is_active: boolean;
}
