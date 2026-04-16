import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { UserPlus, Check, X, Users } from 'lucide-react'
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input, Select } from '@/components/ui/Input'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { Modal } from '@/components/ui/Modal'
import { Spinner } from '@/components/ui/Spinner'
import { toast } from '@/components/ui/Toast'
import { useRelationshipStore } from '@/store/relationship'
import { useRealtime } from '@/hooks/useRealtime'
import { useAuth } from '@/hooks/useAuth'
import {
  acceptRequest, findUserByUsername, listIncomingRequests,
  listMyRelationships, rejectRequest, sendRequest
} from './relationshipService'
import type { RelationshipRequest, RelationshipType, UserProfile } from '@/types/database'

const typeLabels: Record<RelationshipType, string> = {
  friend: 'Amistad',
  purpose_friend: 'Amistad con propósito',
  dating: 'Noviazgo',
  marriage: 'Matrimonio'
}

const typeTones: Record<RelationshipType, 'brand' | 'green' | 'rose' | 'amber'> = {
  friend: 'brand', purpose_friend: 'green', dating: 'rose', marriage: 'amber'
}

export function RelationshipsPage() {
  const nav = useNavigate()
  const { user } = useAuth()
  const { list, setList, setActive } = useRelationshipStore()
  const [requests, setRequests] = useState<(RelationshipRequest & { from_user: UserProfile })[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)

  async function refresh() {
    setLoading(true)
    try {
      const [rels, reqs] = await Promise.all([listMyRelationships(), listIncomingRequests()])
      setList(rels); setRequests(reqs)
    } catch (e) { toast.error((e as Error).message) }
    finally { setLoading(false) }
  }

  useEffect(() => { refresh() /* eslint-disable-next-line */ }, [])

  useRealtime('relationship_requests', user ? `to_user_id=eq.${user.id}` : null, '*', () => refresh())
  useRealtime('relationships', null, '*', () => refresh())

  async function onAccept(id: string) {
    try { await acceptRequest(id); toast.success('Relación creada'); refresh() }
    catch (e) { toast.error((e as Error).message) }
  }
  async function onReject(id: string) {
    try { await rejectRequest(id); toast.info('Solicitud rechazada'); refresh() }
    catch (e) { toast.error((e as Error).message) }
  }

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold">Vínculos</h2>
        <Button onClick={() => setOpen(true)}><UserPlus className="w-4 h-4" />Invitar</Button>
      </div>

      {requests.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Solicitudes pendientes</CardTitle></CardHeader>
          <CardBody>
            <ul className="space-y-2">
              {requests.map(r => (
                <li key={r.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/5">
                  <Avatar src={r.from_user.avatar_url} name={r.from_user.display_name ?? r.from_user.username} />
                  <div className="flex-1">
                    <p className="font-medium">{r.from_user.display_name ?? r.from_user.username}</p>
                    <p className="text-xs text-surface-200/60">@{r.from_user.username} · {typeLabels[r.proposed_type]}</p>
                    {r.message && <p className="text-xs text-surface-200/70 mt-1">“{r.message}”</p>}
                  </div>
                  <Button size="icon" variant="secondary" onClick={() => onAccept(r.id)} aria-label="Aceptar">
                    <Check className="w-4 h-4" />
                  </Button>
                  <Button size="icon" variant="ghost" onClick={() => onReject(r.id)} aria-label="Rechazar">
                    <X className="w-4 h-4" />
                  </Button>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      )}

      {loading ? (
        <div className="flex justify-center py-10"><Spinner /></div>
      ) : list.length === 0 ? (
        <EmptyState
          icon={<Users className="w-10 h-10" />}
          title="Aún no tienes vínculos"
          description="Invita a alguien por su usuario para conectar."
          action={<Button onClick={() => setOpen(true)}>Enviar invitación</Button>}
        />
      ) : (
        <div className="grid gap-3">
          {list.map(item => (
            <button key={item.relationship.id}
              onClick={() => { setActive(item); nav(`/relations/${item.relationship.id}`) }}
              className="text-left">
              <Card className="hover:border-brand-500/40 transition">
                <div className="flex items-center gap-3">
                  <Avatar src={item.other.avatar_url} name={item.other.display_name ?? item.other.username} size="lg" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-display font-semibold">{item.other.display_name ?? item.other.username}</p>
                      <Badge tone={typeTones[item.relationship.type]}>{typeLabels[item.relationship.type]}</Badge>
                    </div>
                    <p className="text-xs text-surface-200/60">@{item.other.username}</p>
                  </div>
                </div>
              </Card>
            </button>
          ))}
        </div>
      )}

      <InviteModal open={open} onClose={() => { setOpen(false); refresh() }} />
    </div>
  )
}

function InviteModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [username, setUsername] = useState('')
  const [type, setType] = useState<RelationshipType>('friend')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const target = await findUserByUsername(username.trim().toLowerCase())
      if (!target) throw new Error('Usuario no encontrado')
      await sendRequest({ to_user_id: target.id, proposed_type: type, message: message || undefined })
      toast.success('Solicitud enviada')
      setUsername(''); setMessage('')
      onClose()
    } catch (e) { toast.error((e as Error).message) }
    finally { setLoading(false) }
  }

  return (
    <Modal open={open} onClose={onClose} title="Invitar persona">
      <form onSubmit={onSubmit} className="space-y-4">
        <Input label="Usuario" placeholder="@usuario" value={username}
          onChange={e => setUsername(e.target.value.replace('@',''))} required />
        <Select label="Tipo de relación" name="type" value={type}
          onChange={(e) => setType((e.target as HTMLSelectElement).value as RelationshipType)}
          options={[
            { value: 'friend', label: 'Amistad' },
            { value: 'purpose_friend', label: 'Amistad con propósito' },
            { value: 'dating', label: 'Noviazgo' },
            { value: 'marriage', label: 'Matrimonio' }
          ]} />
        <Input label="Mensaje (opcional)" value={message} onChange={e => setMessage(e.target.value)} />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button type="submit" loading={loading}>Enviar</Button>
        </div>
      </form>
    </Modal>
  )
}
