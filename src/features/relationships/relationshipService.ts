import { supabase } from '@/lib/supabase'
import type {
  Relationship, RelationshipRequest, RelationshipSettings,
  RelationshipType, UserProfile
} from '@/types/database'
import type { ActiveRelationship } from '@/store/relationship'

export async function findUserByUsername(username: string): Promise<UserProfile | null> {
  const { data, error } = await supabase
    .from('users').select('*').eq('username', username).maybeSingle()
  if (error) throw error
  return (data as UserProfile | null)
}

export async function sendRequest(params: {
  to_user_id: string
  proposed_type: RelationshipType
  message?: string
}): Promise<RelationshipRequest> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('No autenticado')

  // Validación: si es dating/marriage, verificar que no exista ya una activa para mí
  if (params.proposed_type === 'dating' || params.proposed_type === 'marriage') {
    const { data: existing } = await supabase
      .from('relationships')
      .select('id')
      .in('type', ['dating','marriage'])
      .eq('status', 'active')
      .or(`user_1_id.eq.${user.id},user_2_id.eq.${user.id}`)
      .maybeSingle()
    if (existing) throw new Error('Ya tienes una relación exclusiva activa (noviazgo o matrimonio).')
  }

  const { data, error } = await supabase
    .from('relationship_requests')
    .insert({
      from_user_id: user.id,
      to_user_id: params.to_user_id,
      proposed_type: params.proposed_type,
      message: params.message ?? null
    })
    .select('*').single()
  if (error) throw error
  return data as RelationshipRequest
}

export async function acceptRequest(requestId: string): Promise<Relationship> {
  const { data, error } = await supabase.rpc('accept_relationship_request', { request_id: requestId })
  if (error) throw error
  return data as unknown as Relationship
}

export async function rejectRequest(requestId: string): Promise<void> {
  const { error } = await supabase.rpc('reject_relationship_request', { request_id: requestId })
  if (error) throw error
}

export async function listIncomingRequests(): Promise<(RelationshipRequest & { from_user: UserProfile })[]> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []
  const { data, error } = await supabase
    .from('relationship_requests')
    .select('*, from_user:users!relationship_requests_from_user_id_fkey(*)')
    .eq('to_user_id', user.id)
    .eq('status', 'pending')
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []) as unknown as (RelationshipRequest & { from_user: UserProfile })[]
}

export async function listMyRelationships(): Promise<ActiveRelationship[]> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []
  const { data, error } = await supabase
    .from('relationships')
    .select(`
      *,
      u1:users!relationships_user_1_id_fkey(*),
      u2:users!relationships_user_2_id_fkey(*)
    `)
    .eq('status', 'active')
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []).map((r: unknown) => {
    const row = r as Relationship & { u1: UserProfile; u2: UserProfile }
    const { u1, u2, ...rel } = row
    const other = row.user_1_id === user.id ? u2 : u1
    return { relationship: rel as Relationship, other }
  })
}

export async function getRelationshipSettings(relId: string): Promise<RelationshipSettings | null> {
  const { data, error } = await supabase
    .from('relationship_settings')
    .select('*').eq('relationship_id', relId).maybeSingle()
  if (error) throw error
  return data as RelationshipSettings | null
}

export async function updateRelationshipSettings(
  relId: string, patch: Partial<RelationshipSettings>
): Promise<RelationshipSettings> {
  const { data, error } = await supabase
    .from('relationship_settings')
    .update(patch).eq('relationship_id', relId)
    .select('*').single()
  if (error) throw error
  return data as RelationshipSettings
}

export async function endRelationship(relId: string): Promise<void> {
  const { error } = await supabase
    .from('relationships').update({ status: 'ended' }).eq('id', relId)
  if (error) throw error
}
