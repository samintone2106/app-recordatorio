import { supabase } from '@/lib/supabase'

export async function signInWithPassword(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data
}

export async function signUpWithPassword(params: {
  email: string; password: string; username: string; display_name?: string; avatar?: File | null
}) {
  const { email, password, username, display_name, avatar } = params
  const { data, error } = await supabase.auth.signUp({
    email, password,
    options: { data: { username, display_name: display_name ?? username } }
  })
  if (error) throw error

  // Si hay sesión activa y foto, subirla al bucket y guardar la URL en el perfil.
  if (avatar && data.session && data.user) {
    try {
      const url = await uploadAvatar(data.user.id, avatar)
      await supabase.from('users').update({ avatar_url: url }).eq('id', data.user.id)
    } catch (e) {
      // No bloqueamos el alta por un fallo en la foto.
      console.warn('[auth] avatar upload failed:', e)
    }
  }
  return data
}

export async function uploadAvatar(userId: string, file: File): Promise<string> {
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase()
  const path = `${userId}/avatar-${Date.now()}.${ext}`
  const { error } = await supabase.storage
    .from('avatars')
    .upload(path, file, { upsert: true, contentType: file.type })
  if (error) throw error
  const { data } = supabase.storage.from('avatars').getPublicUrl(path)
  return data.publicUrl
}

export async function resetPassword(email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email)
  if (error) throw error
}
