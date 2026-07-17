import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/queryClient';
import { friendsApi } from '@/api/friends';
import type { FriendUser } from '@/types/api';

export function useFriends() {
  return useQuery({ queryKey: queryKeys.friends(), queryFn: friendsApi.list });
}

export function useAddFriend() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ method, value }: { method: 'id' | 'email' | 'phone'; value: string | number }) =>
      friendsApi.add(method, value),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.friends() });
      qc.invalidateQueries({ queryKey: queryKeys.rooms() });
    },
  });
}

export function useRemoveFriend() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => friendsApi.remove(id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: queryKeys.friends() });
      const prev = qc.getQueryData<FriendUser[]>(queryKeys.friends());
      qc.setQueryData<FriendUser[]>(queryKeys.friends(), (old = []) =>
        old.filter((f) => f.id !== id)
      );
      return { prev };
    },
    onError: (_e, _id, ctx: any) => {
      if (ctx?.prev) qc.setQueryData(queryKeys.friends(), ctx.prev);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.rooms() });
    },
  });
}
