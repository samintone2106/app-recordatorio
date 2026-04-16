import { supabase } from '@/lib/supabase'
import type { BibleBook, BibleVerse } from '@/types/database'

export async function listBooks(): Promise<BibleBook[]> {
  const { data, error } = await supabase.from('bible_books').select('*').order('id')
  if (error) throw error
  return (data ?? []) as BibleBook[]
}

export async function getChapter(bookId: number, chapter: number): Promise<BibleVerse[]> {
  const { data, error } = await supabase
    .from('bible_verses').select('*')
    .eq('book_id', bookId).eq('chapter', chapter)
    .order('verse')
  if (error) throw error
  return (data ?? []) as BibleVerse[]
}

export async function searchVerses(q: string): Promise<BibleVerse[]> {
  if (!q.trim()) return []
  const { data, error } = await supabase
    .from('bible_verses').select('*')
    .ilike('text', `%${q}%`).limit(50)
  if (error) throw error
  return (data ?? []) as BibleVerse[]
}

export async function toggleFavorite(verseId: number, note?: string): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('No autenticado')
  const { data: existing } = await supabase
    .from('bible_favorites').select('user_id')
    .eq('user_id', user.id).eq('verse_id', verseId).maybeSingle()
  if (existing) {
    await supabase.from('bible_favorites').delete().eq('user_id', user.id).eq('verse_id', verseId)
  } else {
    await supabase.from('bible_favorites').insert({ user_id: user.id, verse_id: verseId, note: note ?? null })
  }
}

export async function listFavorites(): Promise<(BibleVerse & { note: string | null })[]> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []
  const { data, error } = await supabase
    .from('bible_favorites').select('note, bible_verses(*)').eq('user_id', user.id)
  if (error) throw error
  return (data ?? []).map((r: unknown) => {
    const row = r as { note: string | null; bible_verses: BibleVerse }
    return { ...row.bible_verses, note: row.note }
  })
}
