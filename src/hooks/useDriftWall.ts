'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { getApiErrorMessage } from '@/lib/axios';
import { driftWallService } from '@/services/driftwall.service';
import type { AdminDriftWallUpdatePayload } from '@/types/driftwall.types';

export const driftWallKeys = {
  all: ['driftwall'] as const,
  list: () => [...driftWallKeys.all, 'list'] as const,
};

export function useAdminDriftWall() {
  return useQuery({
    queryKey: driftWallKeys.list(),
    queryFn: () => driftWallService.listCards(),
  });
}

export function useDriftWallMutations() {
  const queryClient = useQueryClient();

  const updateCard = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: AdminDriftWallUpdatePayload;
    }) => driftWallService.updateCard(id, payload),
    onSuccess: async () => {
      await fetch('/api/revalidate/pages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: 'home' }),
      }).catch(() => undefined);
      toast.success('Hero DriftWall card updated.');
      void queryClient.invalidateQueries({ queryKey: driftWallKeys.all });
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Could not update Hero card.'));
    },
  });

  return { updateCard };
}
