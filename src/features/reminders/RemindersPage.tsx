import { useEffect, useState, type FormEvent } from 'react'
import { Bell, Plus, Trash2 } from 'lucide-react'
import { Card, CardBody } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input, Select } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Spinner } from '@/components/ui/Spinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { toast } from '@/components/ui/Toast'
import type { Reminder, ReminderRepeat, ReminderType } from '@/types/database'
import { createReminder, deleteReminder, listReminders, toggleReminder } from './reminderService'

export function RemindersPage() {
  const [items, setItems] = useState<Reminder[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)

  async function refresh() {
    setLoading(true)
    try { setItems(await listReminders()) }
    catch (e) { toast.error((e as Error).message) }
    finally { setLoading(false) }
  }
  useEffect(() => { refresh() }, [])

  async function onToggle(id: string, v: boolean) {
    try { await toggleReminder(id, v); refresh() }
    catch (e) { toast.error((e as Error).message) }
  }
  async function onDelete(id: string) {
    if (!confirm('¿Eliminar recordatorio?')) return
    try { await deleteReminder(id); refresh() }
    catch (e) { toast.error((e as Error).message) }
  }

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold">Alarmas</h2>
        <Button onClick={() => setOpen(true)}><Plus className="w-4 h-4" />Nueva</Button>
      </div>

      {loading ? <div className="flex justify-center py-10"><Spinner /></div>
        : items.length === 0 ? (
          <EmptyState
            icon={<Bell className="w-10 h-10" />}
            title="Sin recordatorios"
            description="Crea tu primer recordatorio."
            action={<Button onClick={() => setOpen(true)}>Crear</Button>}
          />
        ) : (
          <div className="grid gap-3">
            {items.map(r => (
              <Card key={r.id}>
                <CardBody className="flex items-center gap-3">
                  <div className="flex-1">
                    <p className="font-display text-lg font-semibold">{r.time.slice(0, 5)} · {r.title}</p>
                    <p className="text-xs text-surface-200/60">{r.repeat} · {r.type}</p>
                    {r.description && <p className="text-xs text-surface-200/70 mt-1">{r.description}</p>}
                  </div>
                  <button onClick={() => onToggle(r.id, !r.active)}
                    className={`w-10 h-6 rounded-full p-0.5 transition ${r.active ? 'bg-brand-500' : 'bg-white/10'}`}>
                    <span className={`block w-5 h-5 bg-white rounded-full transition ${r.active ? 'translate-x-4' : ''}`} />
                  </button>
                  <Button size="icon" variant="ghost" onClick={() => onDelete(r.id)} aria-label="Eliminar">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </CardBody>
              </Card>
            ))}
          </div>
        )}

      <CreateModal open={open} onClose={() => { setOpen(false); refresh() }} />
    </div>
  )
}

function CreateModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [title, setTitle] = useState('')
  const [time, setTime] = useState('08:00')
  const [repeat, setRepeat] = useState<ReminderRepeat>('daily')
  const [type, setType] = useState<ReminderType>('alarm')
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      await createReminder({ title, time, repeat, type })
      toast.success('Recordatorio creado')
      setTitle('')
      onClose()
    } catch (e) { toast.error((e as Error).message) }
    finally { setLoading(false) }
  }

  return (
    <Modal open={open} onClose={onClose} title="Nuevo recordatorio">
      <form onSubmit={onSubmit} className="space-y-4">
        <Input label="Título" required value={title} onChange={e => setTitle(e.target.value)} />
        <Input label="Hora" type="time" required value={time} onChange={e => setTime(e.target.value)} />
        <Select label="Repetir" name="repeat" value={repeat}
          onChange={e => setRepeat((e.target as HTMLSelectElement).value as ReminderRepeat)}
          options={[
            { value: 'none', label: 'Una vez' },
            { value: 'daily', label: 'Diario' },
            { value: 'weekdays', label: 'Lun-Vie' },
            { value: 'weekends', label: 'Sáb-Dom' },
            { value: 'weekly', label: 'Semanal' },
            { value: 'monthly', label: 'Mensual' }
          ]} />
        <Select label="Tipo" name="type" value={type}
          onChange={e => setType((e.target as HTMLSelectElement).value as ReminderType)}
          options={[
            { value: 'alarm', label: 'Alarma' },
            { value: 'habit', label: 'Hábito' },
            { value: 'prayer', label: 'Oración' },
            { value: 'devotional', label: 'Devocional' },
            { value: 'relationship', label: 'Relación' },
            { value: 'custom', label: 'Personalizado' }
          ]} />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button type="submit" loading={loading}>Crear</Button>
        </div>
      </form>
    </Modal>
  )
}
