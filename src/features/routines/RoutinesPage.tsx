import { useEffect, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Dumbbell, Plus, Sparkles, Trash2 } from 'lucide-react'
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input, Select } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Badge } from '@/components/ui/Badge'
import { Spinner } from '@/components/ui/Spinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { toast } from '@/components/ui/Toast'
import type { Routine, RoutineLevel, RoutineLocation } from '@/types/database'
import { deleteRoutine, generateAIRoutine, listRoutines } from './routineService'

export function RoutinesPage() {
  const [params] = useSearchParams()
  const relId = params.get('rel')
  const [routines, setRoutines] = useState<Routine[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)

  async function refresh() {
    setLoading(true)
    try { setRoutines(await listRoutines(relId ?? undefined)) }
    catch (e) { toast.error((e as Error).message) }
    finally { setLoading(false) }
  }
  useEffect(() => { refresh() /* eslint-disable-next-line */ }, [relId])

  async function onDelete(id: string) {
    if (!confirm('¿Eliminar rutina?')) return
    try { await deleteRoutine(id); refresh(); toast.success('Rutina eliminada') }
    catch (e) { toast.error((e as Error).message) }
  }

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold">Rutinas</h2>
        <Button onClick={() => setOpen(true)}><Plus className="w-4 h-4" />Generar con IA</Button>
      </div>

      {loading ? <div className="flex justify-center py-10"><Spinner /></div>
        : routines.length === 0 ? (
          <EmptyState
            icon={<Dumbbell className="w-10 h-10" />}
            title="Aún no tienes rutinas"
            description="Genera una rutina con IA en segundos."
            action={<Button onClick={() => setOpen(true)}>Generar ahora</Button>}
          />
        ) : (
          <div className="grid gap-3">
            {routines.map(r => (
              <Card key={r.id}>
                <CardHeader>
                  <div>
                    <div className="flex items-center gap-2">
                      <CardTitle>{r.title}</CardTitle>
                      {r.ai_generated && <Badge tone="brand"><Sparkles className="w-3 h-3" />IA</Badge>}
                    </div>
                    <p className="text-xs text-surface-200/60 mt-1">
                      {r.level} · {r.duration_minutes} min · {r.location}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <Link to={`/routines/${r.id}`}><Button size="sm" variant="secondary">Ver</Button></Link>
                    <Button size="icon" variant="ghost" onClick={() => onDelete(r.id)} aria-label="Eliminar">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardBody>
                  <p>{r.exercises.length} ejercicios</p>
                </CardBody>
              </Card>
            ))}
          </div>
        )}

      <AIGenerateModal open={open} onClose={() => { setOpen(false); refresh() }} relId={relId} />
    </div>
  )
}

function AIGenerateModal({ open, onClose, relId }: { open: boolean; onClose: () => void; relId: string | null }) {
  const [level, setLevel] = useState<RoutineLevel>('beginner')
  const [minutes, setMinutes] = useState(30)
  const [location, setLocation] = useState<RoutineLocation>('home')
  const [focus, setFocus] = useState('')
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      await generateAIRoutine({ level, duration_minutes: minutes, location, focus: focus || undefined, relationship_id: relId })
      toast.success('Rutina generada')
      onClose()
    } catch (e) { toast.error((e as Error).message) }
    finally { setLoading(false) }
  }

  return (
    <Modal open={open} onClose={onClose} title="Generar rutina con IA">
      <form onSubmit={onSubmit} className="space-y-4">
        <Select label="Nivel" name="level" value={level}
          onChange={e => setLevel((e.target as HTMLSelectElement).value as RoutineLevel)}
          options={[
            { value: 'beginner', label: 'Principiante' },
            { value: 'intermediate', label: 'Intermedio' },
            { value: 'advanced', label: 'Avanzado' }
          ]} />
        <Input type="number" label="Duración (minutos)" min={5} max={240}
          value={minutes} onChange={e => setMinutes(Number(e.target.value))} />
        <Select label="Ubicación" name="location" value={location}
          onChange={e => setLocation((e.target as HTMLSelectElement).value as RoutineLocation)}
          options={[
            { value: 'home', label: 'Casa' },
            { value: 'gym', label: 'Gimnasio' },
            { value: 'outdoor', label: 'Exterior' }
          ]} />
        <Input label="Enfoque (opcional)" placeholder="piernas, fuerza, cardio…"
          value={focus} onChange={e => setFocus(e.target.value)} />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button type="submit" loading={loading}><Sparkles className="w-4 h-4" />Generar</Button>
        </div>
      </form>
    </Modal>
  )
}
