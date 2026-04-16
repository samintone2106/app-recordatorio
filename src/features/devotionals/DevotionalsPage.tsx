import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { BookOpen, Sparkles, CheckCircle2 } from 'lucide-react'
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Spinner } from '@/components/ui/Spinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { toast } from '@/components/ui/Toast'
import type { Devotional } from '@/types/database'
import { generateDailyDevotional, listDevotionals, markDevotionalDone } from './devotionalService'

export function DevotionalsPage() {
  const [params] = useSearchParams()
  const relId = params.get('rel')
  const [items, setItems] = useState<Devotional[]>([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)

  async function refresh() {
    setLoading(true)
    try { setItems(await listDevotionals(relId)) }
    catch (e) { toast.error((e as Error).message) }
    finally { setLoading(false) }
  }
  useEffect(() => { refresh() /* eslint-disable-next-line */ }, [relId])

  async function onGenerate() {
    setGenerating(true)
    try {
      await generateDailyDevotional({ relationship_id: relId })
      toast.success('Nuevo devocional listo')
      refresh()
    } catch (e) { toast.error((e as Error).message) }
    finally { setGenerating(false) }
  }

  async function onComplete(id: string) {
    try { await markDevotionalDone(id); toast.success('Devocional completado') }
    catch (e) { toast.error((e as Error).message) }
  }

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold">Devocional</h2>
        <Button onClick={onGenerate} loading={generating}>
          <Sparkles className="w-4 h-4" />Generar hoy
        </Button>
      </div>

      {loading ? <div className="flex justify-center py-10"><Spinner /></div>
        : items.length === 0 ? (
          <EmptyState
            icon={<BookOpen className="w-10 h-10" />}
            title="Aún no hay devocionales"
            description="Genera tu primer devocional diario personalizado."
            action={<Button onClick={onGenerate} loading={generating}><Sparkles className="w-4 h-4" />Generar</Button>}
          />
        ) : (
          <div className="grid gap-3">
            {items.map(d => (
              <Card key={d.id}>
                <CardHeader>
                  <div>
                    <CardTitle>{d.title}</CardTitle>
                    <Badge tone="brand" className="mt-2">{d.verse_reference}</Badge>
                  </div>
                  <Button size="sm" variant="secondary" onClick={() => onComplete(d.id)}>
                    <CheckCircle2 className="w-4 h-4" />Listo
                  </Button>
                </CardHeader>
                <CardBody className="space-y-3">
                  {d.verse_text && <blockquote className="italic text-surface-100 border-l-2 border-brand-500/50 pl-3">“{d.verse_text}”</blockquote>}
                  <p className="whitespace-pre-line">{d.content}</p>
                  {d.reflection && (
                    <div>
                      <h4 className="text-xs uppercase tracking-wide text-brand-300 mb-1">Reflexión</h4>
                      <p>{d.reflection}</p>
                    </div>
                  )}
                  {d.action && (
                    <div>
                      <h4 className="text-xs uppercase tracking-wide text-emerald-300 mb-1">Acción de hoy</h4>
                      <p>{d.action}</p>
                    </div>
                  )}
                </CardBody>
              </Card>
            ))}
          </div>
        )}
    </div>
  )
}
