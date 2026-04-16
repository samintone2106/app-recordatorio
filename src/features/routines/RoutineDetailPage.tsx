import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle2 } from 'lucide-react'
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Spinner } from '@/components/ui/Spinner'
import { toast } from '@/components/ui/Toast'
import type { Routine } from '@/types/database'
import { getRoutine, logRoutine } from './routineService'

export function RoutineDetailPage() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  const [r, setR] = useState<Routine | null>(null)
  const [loading, setLoading] = useState(true)
  const [marking, setMarking] = useState(false)

  useEffect(() => {
    getRoutine(id).then(setR).catch(e => toast.error((e as Error).message)).finally(() => setLoading(false))
  }, [id])

  async function markDone() {
    setMarking(true)
    try { await logRoutine(id, true); toast.success('¡Rutina completada!') }
    catch (e) { toast.error((e as Error).message) }
    finally { setMarking(false) }
  }

  if (loading) return <div className="flex justify-center py-10"><Spinner /></div>
  if (!r) return <p className="py-10 text-center text-surface-200/70">Rutina no encontrada.</p>

  return (
    <div className="space-y-5 animate-fade-up">
      <button onClick={() => nav(-1)} className="flex items-center gap-1 text-sm text-surface-200/70 hover:text-white">
        <ArrowLeft className="w-4 h-4" /> Volver
      </button>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>{r.title}</CardTitle>
            <div className="flex gap-2 mt-2">
              <Badge tone="brand">{r.level}</Badge>
              <Badge>{r.duration_minutes} min</Badge>
              <Badge>{r.location}</Badge>
            </div>
          </div>
        </CardHeader>
        <CardBody>
          <ul className="space-y-2">
            {r.exercises.map((ex, i) => (
              <li key={i} className="flex justify-between items-start p-3 rounded-lg bg-white/5">
                <div>
                  <p className="font-medium">{ex.name}</p>
                  {ex.notes && <p className="text-xs text-surface-200/60 mt-0.5">{ex.notes}</p>}
                </div>
                <div className="text-right text-xs text-surface-200/70">
                  {ex.sets && <p>{ex.sets} × {ex.reps}</p>}
                  {ex.duration_seconds && <p>{ex.duration_seconds}s</p>}
                  {ex.rest_seconds != null && <p>descanso {ex.rest_seconds}s</p>}
                </div>
              </li>
            ))}
          </ul>
        </CardBody>
      </Card>

      <Button size="lg" className="w-full" onClick={markDone} loading={marking}>
        <CheckCircle2 className="w-5 h-5" /> Marcar como completada
      </Button>
    </div>
  )
}
