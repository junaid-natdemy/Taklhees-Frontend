export type EmploymentType =
  | 'full-time'
  | 'part-time'
  | 'contract'
  | 'internship'
  | 'remote';

export interface JobOpening {
  id: number;
  title: string;
  slug: string;
  department: string;
  location: string;
  employment_type: EmploymentType | string;
  employment_type_label: string;
  summary: string;
  description: string;
  responsibilities: string[];
  qualifications: string[];
  skills: string[];
  experience_requirements: string;
  benefits: string[];
  additional_info: string;
  application_url: string;
  icon: string;
  is_new: boolean;
  is_featured: boolean;
  published_at: string;
  display_order: number;
}

export interface CareerEmploymentTypeFacet {
  value: string;
  label: string;
}

export interface CareerFacets {
  total_openings: number;
  departments: string[];
  locations: string[];
  employment_types: CareerEmploymentTypeFacet[];
}

export interface CareerJobsResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: JobOpening[];
  facets: CareerFacets;
}

export type CareerSortOption = 'relevant' | 'latest';

export interface CareerJobsQueryParams {
  search?: string;
  department?: string;
  location?: string;
  employment_type?: string;
  ordering?: string;
  page?: number;
  page_size?: number;
}

export interface JobApplicationResponse {
  id: number;
  reference_code: string;
  job_id: number;
  job_title: string;
  status: string;
  created_at: string;
}

export type ApplicationStatus =
  | 'new'
  | 'under_review'
  | 'interview'
  | 'confirmed'
  | 'rejected';

export interface AdminJobOpening extends JobOpening {
  is_active: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface AdminJobOpeningPayload {
  title: string;
  slug?: string;
  department: string;
  location: string;
  employment_type: EmploymentType;
  summary: string;
  description: string;
  responsibilities: string[];
  qualifications: string[];
  skills: string[];
  experience_requirements: string;
  benefits: string[];
  additional_info: string;
  application_url: string;
  icon: string;
  is_new: boolean;
  is_featured: boolean;
  is_active: boolean;
  is_published: boolean;
  display_order: number;
}

export interface AdminJobOpeningListParams {
  page?: number;
  page_size?: number;
  search?: string;
  department?: string;
  location?: string;
  employment_type?: string;
  is_published?: boolean;
  is_active?: boolean;
  is_featured?: boolean;
}

export interface AdminJobOpeningListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: AdminJobOpening[];
}

export interface AdminJobApplication {
  id: number;
  reference_code: string;
  job: number;
  job_title_snapshot: string;
  full_name: string;
  email: string;
  phone: string;
  current_location: string;
  years_of_experience: string;
  notice_period: string;
  cover_letter: string;
  cv_file: string;
  cv_original_name: string;
  cv_size_bytes: number;
  status: ApplicationStatus;
  created_at: string;
  updated_at: string;
}

export interface AdminJobApplicationListParams {
  page?: number;
  page_size?: number;
  search?: string;
  job?: number;
  status?: ApplicationStatus;
}

export interface AdminJobApplicationListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: AdminJobApplication[];
}

export const EMPLOYMENT_TYPE_OPTIONS: { value: EmploymentType; label: string }[] =
  [
    { value: 'full-time', label: 'Full-time' },
    { value: 'part-time', label: 'Part-time' },
    { value: 'contract', label: 'Contract' },
    { value: 'internship', label: 'Internship' },
    { value: 'remote', label: 'Remote' },
  ];

export const APPLICATION_STATUS_OPTIONS: {
  value: ApplicationStatus;
  label: string;
}[] = [
  { value: 'new', label: 'New' },
  { value: 'under_review', label: 'Under Review' },
  { value: 'interview', label: 'Interview' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'rejected', label: 'Rejected' },
];

export const CAREER_ICON_OPTIONS = [
  { value: 'briefcase', label: 'Corporate / PRO' },
  { value: 'building', label: 'Business Setup' },
  { value: 'shield', label: 'Legal & Compliance' },
  { value: 'file-text', label: 'Documentation' },
  { value: 'users', label: 'Client Advisory' },
  { value: 'award', label: 'Leadership' },
] as const;

export const DEPARTMENT_PRESETS = [
  'PRO & Government Relations',
  'Business Setup Advisory',
  'Legal & Attestation',
  'Document Clearing & Typing',
  'Client Relations',
  'Finance & Tax Compliance',
  'Operations & Admin',
] as const;

export const LOCATION_PRESETS = [
  'Abu Dhabi',
  'Dubai',
  'Al Ain',
  'Sharjah',
  'UAE (Multiple Branches)',
] as const;

export const EXPERIENCE_PRESETS = [
  '1–2 Years UAE Experience',
  '2–4 Years UAE Experience',
  '5+ Years UAE Experience',
  'Fresh Graduate / Entry Level',
] as const;

export const SKILL_SUGGESTIONS = [
  'TAMM Portal',
  'MOHRE / Tasheel',
  'ICP / GDRFA',
  'DED Licensing',
  'MOFA Attestation',
  'Arabic & English',
  'Corporate PRO',
  'VAT & Tax Filing',
] as const;

export const BENEFIT_PRESETS = [
  'UAE Residence Visa & Emirates ID',
  'Comprehensive Health Insurance',
  'Annual Paid Leave & Air Ticket',
  'Performance-Based Bonus',
  'Career Growth & Training',
] as const;
