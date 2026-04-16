import { supabase } from '@/lib/supabase'
import type { Reminder, ReminderRepeat, ReminderType } from '@/types/database'

export async function listReminders(): Promise<Reminder[]> {
  const { data, error } = await supabase
    .from('reminders').select('*').order('time', { ascending: true })
  if (error) throw error
  return (data ?? []) as Reminder[]
}

export async function createReminder(params: {
  title: string; time: string; repeat: ReminderRepeat; type: ReminderType
  description?: string; relationship_id?: string | null
}): Promise<Reminder> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('No autenticado')
  const { data, error } = await supabase.from('reminders').insert({
    user_id: user.id,
    relationship_id: params.relationship_id ?? null,
    title: params.title, description: params.description ?? null,
    time: params.time, repeat: params.repeat, type: params.type, active: true
  }).select('*').single()
  if (error) throw error
  return data as Reminder
}

export async function toggleReminder(id: string, active: boolean): Promise<void> {
  const { error } = await supabase.from('reminders').update({ active }).eq('id', id)
  if (error) throw error
}

export async function deleteReminder(id: string): Promise<void> {
  const { error } = await supabase.from('reminders').delete().eq('id', id)
  if (error) throw error
}
