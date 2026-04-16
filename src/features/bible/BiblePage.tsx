import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { BookOpen, Heart, Search } from 'lucide-react'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Input, Select } from '@/components/ui/Input'
import { Spinner } from '@/components/ui/Spinner'
import { toast } from '@/components/ui/Toast'
import { useDebounce } from '@/hooks/useDebounce'
import type { BibleBook, BibleVerse } from '@/types/database'
import { getChapter, listBooks, searchVerses, toggleFavorite } from './bibleService'

type Tab = 'read' | 'search' | 'favs'

export function BiblePage() {
  const [tab, setTab] = useState<Tab>('read')
  const [books, setBooks] = useState<BibleBook[]>([])
  useEffect(() => { listBooks().then(setBooks).catch(e => toast.error((e as Error).message)) }, [])

  return (
    <div className="space-y-4 animate-fade-up">
      <h2 className="font-display text-2xl font-bold">Biblia</h2>
      <div className="flex gap-2 text-sm">
        <TabBtn active={tab === 'read'} onClick={() => setTab('read')} icon={<BookOpen className="w-4 h-4" />}>Leer</TabBtn>
        <TabBtn active={tab === 'search'} onClick={() => setTab('search')} icon={<Search className="w-4 h-4" />}>Buscar</TabBtn>
        <TabBtn active={tab === 'favs'} onClick={() => setTab('favs')} icon={<Heart className="w-4 h-4" />}>Favoritos</TabBtn>
      </div>

      {tab === 'read' && <Reader books={books} />}
      {tab === 'search' && <SearchTab />}
      {tab === 'favs' && <Favorites />}
    </div>
  )
}

function TabBtn({ children, active, onClick, icon }:
  { children: ReactNode; active: boolean; onClick: () => void; icon: ReactNode }) {
  return (
    <button onClick={onClick}
      className={`px-3 py-1.5 rounded-full border flex items-center gap-1 transition ${
        active ? 'bg-brand-500 border-brand-500 text-white' : 'border-white/10 text-surface-200/80 hover:bg-white/5'
      }`}>
      {icon}{children}
    </button>
  )
}

function Reader({ books }: { books: BibleBook[] }) {
  const [bookId, setBookId] = useState(40)
  const [chapter, setChapter] = useState(1)
  const [verses, setVerses] = useState<BibleVerse[]>([])
  const [loading, setLoading] = useState(false)
  const book = useMemo(() => books.find(b => b.id === bookId), [books, bookId])

  useEffect(() => {
    setLoading(true)
    getChapter(bookId, chapter).then(setVerses).catch(e => toast.error((e as Error).message)).finally(() => setLoading(false))
  }, [bookId, chapter])

  return (
    <Card>
      <CardHeader>
        <div className="flex gap-2 w-full">
          <Select name="book" className="flex-1" value={String(bookId)}
            onChange={(e) => { setBookId(Number((e.target as HTMLSelectElement).value)); setChapter(1) }}
            options={books.map(b => ({ value: String(b.id), label: b.name }))} />
          <Select name="chapter" className="w-24" value={String(chapter)}
            onChange={(e) => setChapter(Number((e.target as HTMLSelectElement).value))}
            options={Array.from({ length: book?.chapters ?? 1 }, (_, i) => ({ value: String(i+1), label: String(i+1) }))} />
        </div>
      </CardHeader>
      <CardBody>
        {loading ? <div className="flex justify-center py-8"><Spinner /></div>
          : verses.length === 0
            ? <p className="text-sm text-surface-200/60 text-center py-6">Capítulo sin contenido — importa versículos a <code>bible_verses</code>.</p>
            : (
              <div className="space-y-2 leading-relaxed">
                {verses.map(v => (
                  <p key={v.id} className="text-surface-100">
                    <sup className="text-brand-400 mr-1">{v.verse}</sup>{v.text}
                    <button onClick={() => toggleFavorite(v.id)} className="ml-1 text-surface-200/40 hover:text-rose-400" aria-label="Favorito">
                      <Heart className="w-3 h-3 inline" />
                    </button>
                  </p>
                ))}
              </div>
            )}
      </CardBody>
    </Card>
  )
}

function SearchTab() {
  const [q, setQ] = useState('')
  const debounced = useDebounce(q, 400)
  const [results, setResults] = useState<BibleVerse[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!debounced) { setResults([]); return }
    setLoading(true)
    searchVerses(debounced).then(setResults).catch(e => toast.error((e as Error).message)).finally(() => setLoading(false))
  }, [debounced])

  return (
    <div className="space-y-3">
      <Input placeholder="Buscar en la Biblia…" value={q} onChange={e => setQ(e.target.value)} />
      {loading && <div className="flex justify-center py-4"><Spinner /></div>}
      {!loading && results.map(v => (
        <Card key={v.id}>
          <CardBody>
            <p className="text-xs text-brand-400 mb-1">{v.book_id} {v.chapter}:{v.verse}</p>
            <p>{v.text}</p>
          </CardBody>
        </Card>
      ))}
    </div>
  )
}

function Favorites() {
  return <Card><CardBody className="text-sm text-surface-200/70">Marca versículos con el corazón para verlos aquí.</CardBody></Card>
}
