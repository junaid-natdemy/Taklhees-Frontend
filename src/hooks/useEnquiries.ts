'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { getApiErrorMessage } from '@/lib/axios';
import { enquiryService } from '@/services/enquiry.service';
import type {
  AdminContactUpdatePayload,
  AdminEnquiryListParams,
  AdminNewsletterListParams,
  AdminProposalUpdatePayload,
  NewsletterStatus,
} from '@/types/enquiry.types';

export const enquiryKeys = {
  all: ['enquiries'] as const,
  contacts: (params?: AdminEnquiryListParams) =>
    [...enquiryKeys.all, 'contacts', params ?? {}] as const,
  proposals: (params?: AdminEnquiryListParams) =>
    [...enquiryKeys.all, 'proposals', params ?? {}] as const,
  newsletter: (params?: AdminNewsletterListParams) =>
    [...enquiryKeys.all, 'newsletter', params ?? {}] as const,
};

export function useAdminContacts(params: AdminEnquiryListParams = {}) {
  return useQuery({
    queryKey: enquiryKeys.contacts(params),
    queryFn: () => enquiryService.listContacts(params),
  });
}

export function useAdminProposals(params: AdminEnquiryListParams = {}) {
  return useQuery({
    queryKey: enquiryKeys.proposals(params),
    queryFn: () => enquiryService.listProposals(params),
  });
}

export function useAdminNewsletter(params: AdminNewsletterListParams = {}) {
  return useQuery({
    queryKey: enquiryKeys.newsletter(params),
    queryFn: () => enquiryService.listNewsletter(params),
  });
}

export function useEnquiryMutations() {
  const queryClient = useQueryClient();

  const invalidateAll = () => {
    void queryClient.invalidateQueries({ queryKey: enquiryKeys.all });
  };

  const updateContact = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: AdminContactUpdatePayload;
    }) => enquiryService.updateContact(id, payload),
    onSuccess: () => {
      toast.success('Contact enquiry updated.');
      invalidateAll();
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Could not update contact enquiry.'));
    },
  });

  const deleteContact = useMutation({
    mutationFn: (id: number) => enquiryService.removeContact(id),
    onSuccess: () => {
      toast.success('Contact enquiry deleted.');
      invalidateAll();
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Could not delete contact enquiry.'));
    },
  });

  const updateProposal = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: AdminProposalUpdatePayload;
    }) => enquiryService.updateProposal(id, payload),
    onSuccess: () => {
      toast.success('Service proposal updated.');
      invalidateAll();
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Could not update service proposal.'));
    },
  });

  const deleteProposal = useMutation({
    mutationFn: (id: number) => enquiryService.removeProposal(id),
    onSuccess: () => {
      toast.success('Service proposal deleted.');
      invalidateAll();
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Could not delete service proposal.'));
    },
  });

  const updateSubscriber = useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: number;
      status: NewsletterStatus;
    }) => enquiryService.updateSubscriber(id, { status }),
    onSuccess: () => {
      toast.success('Subscriber status updated.');
      invalidateAll();
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Could not update subscriber.'));
    },
  });

  const deleteSubscriber = useMutation({
    mutationFn: (id: number) => enquiryService.removeSubscriber(id),
    onSuccess: () => {
      toast.success('Subscriber removed.');
      invalidateAll();
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Could not remove subscriber.'));
    },
  });

  return {
    updateContact,
    deleteContact,
    updateProposal,
    deleteProposal,
    updateSubscriber,
    deleteSubscriber,
  };
}
