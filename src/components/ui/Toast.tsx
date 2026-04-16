import { create } from 'zustand'
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react'
import { cn } from '@/lib/cn'

type ToastType = 'success' | 'error' | 'info'
interface Toast { id: number; type: ToastType; message: string }

interface ToastStore {
  toasts: Toast[]
  push: (t: Omit<Toast, 'id'>) => void
  dismiss: (id: number) => void
}

export const useToastStore = create<ToastStore>((set) => ({
  toasts: [],
  push: (t) => {
    const id = Date.now() + Math.random()
    set(s => ({ toasts: [...s.toasts, { id, ...t }] }))
    setTimeout(() => set(s => ({ toasts: s.toasts.filter(x => x.id !== id) })), 4000)
  },
  dismiss: (id) => set(s => ({ toasts: s.toasts.filter(x => x.id !== id) }))
}))

export const toast = {
  success: (message: string) => useToastStore.getState().push({ type: 'success', message }),
  error:   (message: string) => useToastStore.getState().push({ type: 'error', message }),
  info:    (message: string) => useToastStore.getState().push({ type: 'info', message })
}

const icons = { success: CheckCircle2, error: AlertCircle, info: Info }
const colors = {
  success: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200',
  error:   'border-rose-500/40 bg-rose-500/10 text-rose-200',
  info:    'border-brand-500/40 bg-brand-500/10 text-brand-200'
}

export function ToastContainer() {
  const { toasts, dismiss } = useToastStore()
  return (
    <div className="fixed z-[60] bottom-20 right-4 flex flex-col gap-2 max-w-sm">
      {toasts.map(t => {
        const Icon = icons[t.type]
        return (
          <div key={t.id} className={cn('flex items-start gap-3 p-3 rounded-xl border backdrop-blur animate-fade-up', colors[t.type])}>
            <Icon className="w-5 h-5 mt-0.5 shrink-0" />
            <p className="text-sm flex-1">{t.message}</p>
            <button onClick={() => dismiss(t.id)} className="p-1 rounded hover:bg-white/10"><X className="w-4 h-4" /></button>
          </div>
        )
      })}
    </div>
  )
}
