import { supabase } from '@/lib/supabase'
import { ai } from '@/services/ai'
import type {
  Exercise, Routine, RoutineLevel, RoutineLocation, RoutineLog
} from '@/types/database'

export async function listRoutines(relationshipId?: string): Promise<Routine[]> {
  let q = supabase.from('routines').select('*').order('created_at', { ascending: false })
  if (relationshipId) q = q.eq('relationship_id', relationshipId)
  const { data, error } = await q
  if (error) throw error
  return (data ?? []) as Routine[]
}

export async function getRoutine(id: string): Promise<Routine | null> {
  const { data, error } = await supabase.from('routines').select('*').eq('id', id).maybeSingle()
  if (error) throw error
  return data as Routine | null
}

export async function createRoutine(params: {
  title: string
  level: RoutineLevel
  duration_minutes: number
  location: RoutineLocation
  exercises: Exercise[]
  relationship_id?: string | null
  ai_generated?: boolean
}): Promise<Routine> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('No autenticado')
  const { data, error } = await supabase.from('routines').insert({
    user_id: user.id,
    relationship_id: params.relationship_id ?? null,
    type: params.relationship_id ? 'shared' : 'individual',
    title: params.title,
    level: params.level,
    duration_minutes: params.duration_minutes,
    location: params.location,
    exercises: params.exercises,
    ai_generated: params.ai_generated ?? false
  }).select('*').single()
  if (error) throw error
  return data as Routine
}

export async function generateAIRoutine(params: {
  level: RoutineLevel; duration_minutes: number; location: RoutineLocation; focus?: string; relationship_id?: string | null
}): Promise<Routine> {
  const result = await ai.generateRoutine({
    level: params.level,
    duration_minutes: params.duration_minutes,
    location: params.location,
    focus: params.focus
  })
  const exercises: Exercise[] = [
    ...(result.warmup ?? []),
    ...result.exercises,
    ...(result.cooldown ?? [])
  ]
  return createRoutine({
    title: result.title,
    level: params.level,
    duration_minutes: params.duration_minutes,
    location: params.location,
    exercises,
    relationship_id: params.relationship_id ?? null,
    ai_generated: true
  })
}

export async function logRoutine(routineId: string, completed: boolean, notes?: string): Promise<RoutineLog> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('No autenticado')
  const today = new Date().toISOString().slice(0, 10)
  const { data, error } = await supabase.from('routine_logs').upsert({
    routine_id: routineId, user_id: user.id, completed, notes: notes ?? null, date: today
  }, { onConflict: 'routine_id,user_id,date' }).select('*').single()
  if (error) throw error
  return data as RoutineLog
}

export async function deleteRoutine(id: string): Promise<void> {
  const { error } = await supabase.from('routines').delete().eq('id', id)
  if (error) throw error
}
