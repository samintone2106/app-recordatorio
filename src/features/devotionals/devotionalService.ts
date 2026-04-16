import { supabase } from '@/lib/supabase'
import { ai } from '@/services/ai'
import type { Devotional, DevotionalLog } from '@/types/database'

export async function listDevotionals(relationshipId?: string | null): Promise<Devotional[]> {
  let q = supabase.from('devotionals').select('*').order('created_at', { ascending: false })
  if (relationshipId) q = q.eq('relationship_id', relationshipId)
  const { data, error } = await q
  if (error) throw error
  return (data ?? []) as Devotional[]
}

export async function getDevotional(id: string): Promise<Devotional | null> {
  const { data, error } = await supabase.from('devotionals').select('*').eq('id', id).maybeSingle()
  if (error) throw error
  return data as Devotional | null
}

export async function generateDailyDevotional(params?: {
  theme?: string; mood?: string; verse_preference?: string; relationship_id?: string | null
}): Promise<Devotional> {
  const result = await ai.generateDevotional({
    theme: params?.theme, mood: params?.mood, verse_preference: params?.verse_preference
  })
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('No autenticado')
  const { data, error } = await supabase.from('devotionals').insert({
    user_id: user.id,
    relationship_id: params?.relationship_id ?? null,
    title: result.title,
    verse_reference: result.verse_reference,
    verse_text: result.verse_text,
    content: result.content,
    reflection: result.reflection,
    action: result.action,
    ai_generated: true
  }).select('*').single()
  if (error) {
    console.error('[devotional] insert failed:', error)
    throw new Error(error.message || 'No se pudo guardar el devocional')
  }
  return data as Devotional
}

export async function markDevotionalDone(devotionalId: string, notes?: string): Promise<DevotionalLog> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('No autenticado')
  const { data, error } = await supabase.from('devotional_logs').upsert({
    devotional_id: devotionalId, user_id: user.id, completed: true,
    reflection_notes: notes ?? null, completed_at: new Date().toISOString()
  }, { onConflict: 'devotional_id,user_id' }).select('*').single()
  if (error) throw error
  return data as DevotionalLog
}
