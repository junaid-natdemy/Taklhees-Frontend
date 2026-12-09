import type {
  ServiceCategoryItem,
  ServiceItemRecord,
  ServiceProcessStep,
  ServiceRequirementDoc,
} from '@/lib/api/services';

export type AdminServiceCategory = ServiceCategoryItem;
export type AdminServiceItem = ServiceItemRecord;

export interface AdminServiceCategoryPayload {
  sequence_number: number;
  slug?: string;
  name: string;
  short_tab_label: string;
  description: string;
  icon_name: string;
  landmark_motif: string;
  search_keywords: string;
  is_active: boolean;
}

export interface AdminServiceItemPayload {
  category: number;
  sequence_number: number;
  slug?: string;
  title: string;
  authority: string;
  summary: string;
  deliverables: string[];
  required_documents: ServiceRequirementDoc[];
  eligibility_criteria: string[];
  process_steps: ServiceProcessStep[];
  image?: string | null;
  image_file?: File | null;
  is_featured?: boolean;
  is_published: boolean;
}

export interface AdminServiceCategoryListParams {
  search?: string;
  is_active?: boolean;
}

export interface AdminServiceItemListParams {
  search?: string;
  category?: number;
  is_published?: boolean;
}

export const UAE_AUTHORITY_PRESETS = [
  'ADDED / DED',
  'MOHRE / Tasheel',
  'ICP / GDRFA',
  'MOFA',
  'DOH (Department of Health)',
  'ADMCC',
  'FTA (Federal Tax Authority)',
  'UAE Municipality / Civil Defence',
] as const;

export const UAE_DOCUMENT_PRESETS: readonly ServiceRequirementDoc[] = [
  { name: 'Passport Copy (Valid 6+ Months)', mandatory: true, note: '' },
  { name: 'Emirates ID Copy', mandatory: true, note: '' },
  { name: 'UAE Residence Visa Copy', mandatory: true, note: '' },
  { name: 'Trade License Copy', mandatory: true, note: '' },
  { name: 'MOA / AOA (Memorandum of Association)', mandatory: true, note: '' },
  { name: 'Ejari / Tawtheeq Tenancy Contract', mandatory: true, note: '' },
  { name: 'NOC Letter', mandatory: false, note: 'If applicable' },
] as const;

export const SERVICE_CATEGORY_ICON_OPTIONS = [
  { value: 'briefcase', label: 'Business Setup' },
  { value: 'building', label: 'Corporate & PRO' },
  { value: 'shield', label: 'Licensing & Approvals' },
  { value: 'file-text', label: 'Documentation & Typing' },
  { value: 'heart-pulse', label: 'Healthcare (DOH)' },
  { value: 'graduation-cap', label: 'Education (ADEK)' },
  { value: 'id-card', label: 'Visa & Residency' },
  { value: 'landmark', label: 'Government Liaison' },
] as const;

export const LANDMARK_MOTIF_OPTIONS = [
  { value: 'burj-khalifa', label: 'Burj Khalifa' },
  { value: 'sheikh-zayed-mosque', label: 'Sheikh Zayed Mosque' },
  { value: 'museum-of-the-future', label: 'Museum of the Future' },
  { value: 'louvre-abu-dhabi', label: 'Louvre Abu Dhabi' },
  { value: 'al-hosn', label: 'Qasr Al Hosn' },
  { value: 'corniche-skyline', label: 'Abu Dhabi Corniche' },
] as const;
