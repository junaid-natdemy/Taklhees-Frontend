export type ContactEnquiryStatus =
  | 'new'
  | 'in_review'
  | 'contacted'
  | 'resolved'
  | 'archived';

export type ProposalStatus =
  | 'new'
  | 'in_review'
  | 'quoted'
  | 'resolved'
  | 'archived';

export type EnquiryPriority = 'normal' | 'high' | 'urgent';

export interface ProposalAttachment {
  id: number;
  original_name: string;
  content_type: string;
  file_size: number;
  file_url: string;
  uploaded_at: string;
}

export interface AdminContactEnquiry {
  id: number;
  reference_code: string;
  full_name: string;
  email: string;
  phone: string;
  country: string;
  branch_name: string;
  branch_slug: string;
  service: string;
  message: string;
  status: ContactEnquiryStatus;
  priority: EnquiryPriority;
  admin_notes: string;
  created_at: string;
  updated_at: string;
}

export interface AdminServiceProposal {
  id: number;
  reference_code: string;
  full_name: string;
  email: string;
  phone: string;
  nationality: string;
  emirate: string;
  service: string;
  category: string;
  message: string;
  status: ProposalStatus;
  priority: EnquiryPriority;
  admin_notes: string;
  attachments: ProposalAttachment[];
  created_at: string;
  updated_at: string;
}

export interface AdminEnquiryListParams {
  search?: string;
  status?: string;
  priority?: string;
  branch_slug?: string;
}

export interface AdminContactUpdatePayload {
  status?: ContactEnquiryStatus;
  priority?: EnquiryPriority;
  admin_notes?: string;
}

export interface AdminProposalUpdatePayload {
  status?: ProposalStatus;
  priority?: EnquiryPriority;
  admin_notes?: string;
}

export type NewsletterStatus = 'subscribed' | 'unsubscribed';

export interface AdminNewsletterSubscriber {
  id: number;
  email: string;
  status: NewsletterStatus;
  source: string;
  subscribed_at: string;
  updated_at: string;
}

export interface AdminNewsletterListParams {
  search?: string;
  status?: string;
}
