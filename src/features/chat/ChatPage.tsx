import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Send, Sparkles } from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Spinner } from '@/components/ui/Spinner'
import { toast } from '@/components/ui/Toast'
import { useAuth } from '@/hooks/useAuth'
import { useRealtime } from '@/hooks/useRealtime'
import { useRelationshipStore } from '@/store/relationship'
import { listMessages, sendMessage } from './chatService'
import { ai } from '@/services/ai'
import type { Message } from '@/types/database'

export function ChatPage() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  const { user } = useAuth()
  const active = useRelationshipStore(s => s.active)
  const list = useRelationshipStore(s => s.list)
  const setActive = useRelationshipStore(s => s.setActive)
  const [messages, setMessages] = useState<Message[]>([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [suggesting, setSuggesting] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!active || active.relationship.id !== id) {
      const found = list.find(r => r.relationship.id === id)
      if (found) setActive(found)
    }
    listMessages(id).then(setMessages).catch(e => toast.error((e as Error).message)).finally(() => setLoading(false))
  }, [id, active, list, setActive])

  useRealtime<Message>('messages', `relationship_id=eq.${id}`, 'INSERT', ({ new: m }) => {
    setMessages(prev => prev.find(x => x.id === m.id) ? prev : [...prev, m])
  })

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  async function onSend(e: FormEvent) {
    e.preventDefault()
    const content = text.trim()
    if (!content) return
    setSending(true)
    setText('')
    try { await sendMessage(id, content) }
    catch (err) { toast.error((err as Error).message); setText(content) }
    finally { setSending(false) }
  }

  async function onSuggest() {
    if (!active) return
    setSuggesting(true)
    try {
      const { suggestions } = await ai.generateMessageSuggestion({
        relationship_type: active.relationship.type,
        other_name: active.other.display_name ?? active.other.username,
        tone: 'cariñoso'
      })
      if (suggestions[0]) setText(suggestions[0])
    } catch (e) { toast.error((e as Error).message) }
    finally { setSuggesting(false) }
  }

  if (!active) return <div className="flex justify-center py-10"><Spinner /></div>

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] animate-fade-up">
      <div className="flex items-center gap-3 pb-3 border-b border-white/5">
        <button onClick={() => nav(-1)} className="p-2 -ml-2 rounded-lg hover:bg-white/5">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <Avatar src={active.other.avatar_url} name={active.other.display_name ?? active.other.username} />
        <div>
          <p className="font-semibold">{active.other.display_name ?? active.other.username}</p>
          <p className="text-xs text-surface-200/60">@{active.other.username}</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-4 space-y-2">
        {loading && <div className="flex justify-center"><Spinner /></div>}
        {!loading && messages.length === 0 && (
          <p className="text-center text-sm text-surface-200/60 py-8">Sé el primero en escribir.</p>
        )}
        {messages.map(m => {
          const mine = m.sender_id === user?.id
          return (
            <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] px-3.5 py-2 rounded-2xl text-sm animate-fade-up ${
                mine ? 'bg-brand-600 text-white rounded-br-sm' : 'bg-surface-800 rounded-bl-sm'
              }`}>
                {m.content}
              </div>
            </div>
          )
        })}
        <div ref={endRef} />
      </div>

      <form onSubmit={onSend} className="flex items-end gap-2 pt-3 border-t border-white/5">
        <Button type="button" variant="ghost" size="icon" onClick={onSuggest} loading={suggesting} aria-label="Sugerencia IA">
          <Sparkles className="w-5 h-5" />
        </Button>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); onSend(e as unknown as FormEvent) } }}
          placeholder="Escribe…"
          rows={1}
          className="flex-1 resize-none bg-surface-800/60 border border-white/10 rounded-xl px-3 py-2 focus:outline-none focus:border-brand-500"
        />
        <Button type="submit" size="icon" loading={sending} disabled={!text.trim()} aria-label="Enviar">
          <Send className="w-4 h-4" />
        </Button>
      </form>
    </div>
  )
}
