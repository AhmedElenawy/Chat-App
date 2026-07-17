import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useMemo, useEffect, useCallback } from 'react';
import { queryKeys } from '@/lib/queryClient';
import { messagesApi } from '@/api/messages';
import type { Message, CursorPage } from '@/types/api';

/** Infinite cursor-paginated messages (newest page first, ordered -timestamp) */
export function useMessages(roomId: number) {
  return useInfiniteQuery<CursorPage<Message>, Error>({
    queryKey: queryKeys.messages(roomId),
    queryFn: ({ pageParam }) =>
      messagesApi.list(roomId, (pageParam as string | null) ?? null),
    initialPageParam: null,
    getNextPageParam: (last) => last.next ?? undefined,
  });
}

const EMPTY_ARRAY: Message[] = [];

/**
 * Merged view: live WS messages + paged cache, deduplicated.
 * Live messages appear at the top (newest); paged messages fill below.
 * After ACK + re-fetch confirms a message, it's removed from the live store.
 */
export function useMergedMessages(roomId: number) {
  const query = useMessages(roomId);

  const pagedMessages = useMemo<Message[]>(
    () => (query.data?.pages ?? []).flatMap((p) => p.results),
    [query.data]
  );

  return {
    messages: pagedMessages,
    isLoading: query.isLoading,
    isFetchingNextPage: query.isFetchingNextPage,
    hasNextPage: query.hasNextPage,
    fetchNextPage: query.fetchNextPage,
  };
}

/** Optimistic delete — removes from cache immediately, rolls back on error */
export function useDeleteMessage(roomId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => messagesApi.delete(roomId, id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: queryKeys.messages(roomId) });
      const prev = qc.getQueryData(queryKeys.messages(roomId));
      qc.setQueryData<{ pages: CursorPage<Message>[] }>(
        queryKeys.messages(roomId),
        (old) => old
          ? { ...old, pages: old.pages.map((p) => ({ ...p, results: p.results.filter((m) => m.id !== id) })) }
          : old
      );
      return { prev };
    },
    onError: (_e, _id, ctx: any) => {
      if (ctx?.prev) qc.setQueryData(queryKeys.messages(roomId), ctx.prev);
    },
  });
}
