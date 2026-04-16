import { useEffect, useState, type ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, MessageCircle, Dumbbell, BookOpen, Settings2 } from 'lucide-react'
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/Card'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Spinner } from '@/components/ui/Spinner'
import { toast } from '@/components/ui/Toast'
import { useRelationshipStore } from '@/store/relationship'
import { getRelationshipSettings, updateRelationshipSettings, endRelationship } from './relationshipService'
import type { RelationshipSettings } from '@/types/database'

export function RelationshipDetailPage() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  const active = useRelationshipStore(s => s.active)
  const list = useRelationshipStore(s => s.list)
  const setActive = useRelationshipStore(s => s.setActive)
  const [settings, setSettings] = useState<RelationshipSettings | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!active || active.relationship.id !== id) {
      const found = list.find(r => r.relationship.id === id)
      if (found) setActive(found)
    }
    getRelationshipSettings(id).then(setSettings).catch(e => toast.error((e as Error).message)).finally(() => setLoading(false))
  }, [id, active, list, setActive])

  if (loading) return <div className="flex justify-center py-10"><Spinner /></div>
  if (!active) return <p className="py-10 text-center text-surface-200/70">Relación no encontrada.</p>

  const { other, relationship } = active

  async function toggle(key: keyof RelationshipSettings) {
    if (!settings || typeof settings[key] !== 'boolean') return
    const patch = { [key]: !settings[key] } as Partial<RelationshipSettings>
    try {
      const updated = await updateRelationshipSettings(id, patch)
      setSettings(updated)
    } catch (e) { toast.error((e as Error).message) }
  }

  async function onEnd() {
    if (!confirm('¿Terminar esta relación? Esta acción no se puede deshacer.')) return
    try { await endRelationship(id); toast.info('Relación finalizada'); nav('/relations') }
    catch (e) { toast.error((e as Error).message) }
  }

  return (
    <div className="space-y-5 animate-fade-up">
      <button onClick={() => nav(-1)} className="flex items-center gap-1 text-sm text-surface-200/70 hover:text-white">
        <ArrowLeft className="w-4 h-4" /> Volver
      </button>

      <Card>
        <div className="flex items-center gap-4">
          <Avatar src={other.avatar_url} name={other.display_name ?? other.username} size="xl" />
          <div>
            <h2 className="font-display text-2xl font-bold">{other.display_name ?? other.username}</h2>
            <p className="text-sm text-surface-200/60">@{other.username}</p>
            <Badge tone="brand" className="mt-2">{relationship.type}</Badge>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-3 gap-3">
        <ActionTile icon={<MessageCircle />} label="Chat" onClick={() => nav(`/chat/${id}`)} />
        <ActionTile icon={<Dumbbell />} label="Rutinas" onClick={() => nav(`/routines?rel=${id}`)} />
        <ActionTile icon={<BookOpen />} label="Devocional" onClick={() => nav(`/devotionals?rel=${id}`)} />
      </div>

      {settings && (
        <Card>
          <CardHeader>
            <CardTitle>Ajustes compartidos</CardTitle>
            <Settings2 className="w-4 h-4 text-surface-200/60" />
          </CardHeader>
          <CardBody className="space-y-2">
            <ToggleRow label="Compartir rutinas" value={settings.share_routines} onClick={() => toggle('share_routines')} />
            <ToggleRow label="Compartir devocionales" value={settings.share_devotionals} onClick={() => toggle('share_devotionals')} />
            <ToggleRow label="Ver progreso mutuo" value={settings.share_progress} onClick={() => toggle('share_progress')} />
            <ToggleRow label="Recordatorios compartidos" value={settings.shared_reminders} onClick={() => toggle('shared_reminders')} />
          </CardBody>
        </Card>
      )}

      <Button variant="danger" onClick={onEnd}>Terminar relación</Button>
    </div>
  )
}

function ActionTile({ icon, label, onClick }: { icon: ReactNode; label: string; onClick: () => void }) {
  return (
    <button onClick={onClick}
      className="rounded-xl2 bg-surface-800/60 border border-white/5 p-4 flex flex-col items-center gap-2 hover:border-brand-500/40 transition">
      <span className="text-brand-400">{icon}</span>
      <span className="text-sm font-medium">{label}</span>
    </button>
  )
}

function ToggleRow({ label, value, onClick }: { label: string; value: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} className="w-full flex items-center justify-between py-2 text-left hover:bg-white/5 rounded-lg px-2">
      <span className="text-sm">{label}</span>
      <span className={`w-10 h-6 rounded-full p-0.5 transition ${value ? 'bg-brand-500' : 'bg-white/10'}`}>
        <span className={`block w-5 h-5 bg-white rounded-full transition ${value ? 'translate-x-4' : ''}`} />
      </span>
    </button>
  )
}
