import { apiClient } from '@/lib/axios';
import type {
  AdminContactEnquiry,
  AdminContactUpdatePayload,
  AdminEnquiryListParams,
  AdminNewsletterListParams,
  AdminNewsletterSubscriber,
  AdminProposalUpdatePayload,
  AdminServiceProposal,
  NewsletterStatus,
} from '@/types/enquiry.types';

export const enquiryService = {
  // ── Contact Enquiries ───────────────────────────────────────────────────────
  listContacts: async (
    params: AdminEnquiryListParams = {}
  ): Promise<AdminContactEnquiry[]> => {
    const response = await apiClient.get<AdminContactEnquiry[]>(
      '/enquiries/admin/contacts',
      {
        params: {
          search: params.search || undefined,
          status: params.status || undefined,
          priority: params.priority || undefined,
          branch_slug: params.branch_slug || undefined,
        },
      }
    );
    return response.data;
  },

  updateContact: async (
    id: number,
    payload: AdminContactUpdatePayload
  ): Promise<AdminContactEnquiry> => {
    const response = await apiClient.patch<AdminContactEnquiry>(
      `/enquiries/admin/contacts/${id}`,
      payload
    );
    return response.data;
  },

  removeContact: async (id: number): Promise<void> => {
    await apiClient.delete(`/enquiries/admin/contacts/${id}`);
  },

  // ── Service Proposals ───────────────────────────────────────────────────────
  listProposals: async (
    params: AdminEnquiryListParams = {}
  ): Promise<AdminServiceProposal[]> => {
    const response = await apiClient.get<AdminServiceProposal[]>(
      '/enquiries/admin/proposals',
      {
        params: {
          search: params.search || undefined,
          status: params.status || undefined,
          priority: params.priority || undefined,
          branch_slug: params.branch_slug || undefined,
        },
      }
    );
    return response.data;
  },

  updateProposal: async (
    id: number,
    payload: AdminProposalUpdatePayload
  ): Promise<AdminServiceProposal> => {
    const response = await apiClient.patch<AdminServiceProposal>(
      `/enquiries/admin/proposals/${id}`,
      payload
    );
    return response.data;
  },

  removeProposal: async (id: number): Promise<void> => {
    await apiClient.delete(`/enquiries/admin/proposals/${id}`);
  },

  // ── Business Briefing Newsletter ────────────────────────────────────────────
  listNewsletter: async (
    params: AdminNewsletterListParams = {}
  ): Promise<AdminNewsletterSubscriber[]> => {
    const response = await apiClient.get<AdminNewsletterSubscriber[]>(
      '/enquiries/admin/newsletter',
      {
        params: {
          search: params.search || undefined,
          status: params.status || undefined,
        },
      }
    );
    return response.data;
  },

  updateSubscriber: async (
    id: number,
    payload: { status: NewsletterStatus }
  ): Promise<AdminNewsletterSubscriber> => {
    const response = await apiClient.patch<AdminNewsletterSubscriber>(
      `/enquiries/admin/newsletter/${id}`,
      payload
    );
    return response.data;
  },

  removeSubscriber: async (id: number): Promise<void> => {
    await apiClient.delete(`/enquiries/admin/newsletter/${id}`);
  },
};
