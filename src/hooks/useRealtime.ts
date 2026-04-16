import { useEffect } from 'react'
import { supabase } from '@/lib/supabase'

type Event = 'INSERT' | 'UPDATE' | 'DELETE' | '*'

export function useRealtime<T = unknown>(
  table: string,
  filter: string | null,
  event: Event,
  handler: (payload: { new: T; old: T; eventType: Event }) => void
) {
  useEffect(() => {
    const channel = supabase
      .channel(`rt:${table}:${filter ?? 'all'}:${Math.random().toString(36).slice(2)}`)
      .on(
        'postgres_changes',
        { event, schema: 'public', table, filter: filter ?? undefined },
        (payload) => handler({
          new: payload.new as T,
          old: payload.old as T,
          eventType: payload.eventType as Event
        })
      )
      .subscribe()
    return () => { supabase.removeChannel(channel) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [table, filter, event])
}
