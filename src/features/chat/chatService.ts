import { supabase } from '@/lib/supabase'
import type { Message } from '@/types/database'

export async function listMessages(relationshipId: string, limit = 100): Promise<Message[]> {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('relationship_id', relationshipId)
    .order('created_at', { ascending: true })
    .limit(limit)
  if (error) throw error
  return (data ?? []) as Message[]
}

export async function sendMessage(relationshipId: string, content: string): Promise<Message> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('No autenticado')
  const { data, error } = await supabase
    .from('messages')
    .insert({ relationship_id: relationshipId, sender_id: user.id, content })
    .select('*').single()
  if (error) throw error
  return data as Message
}

export async function markRead(messageIds: string[]) {
  if (messageIds.length === 0) return
  await supabase.from('messages').update({ read_at: new Date().toISOString() }).in('id', messageIds)
}
