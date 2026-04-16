import { useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { Sparkles, Mail, Lock } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { toast } from '@/components/ui/Toast'
import { signInWithPassword } from './authService'

gsap.registerPlugin(useGSAP)

export function LoginPage() {
  const nav = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      await signInWithPassword(email, password)
      toast.success('Bienvenido de vuelta')
      nav('/', { replace: true })
    } catch (err) {
      toast.error((err as Error).message)
    } finally { setLoading(false) }
  }

  const ref = useRef<HTMLDivElement>(null)
  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add({ reduceMotion: '(prefers-reduced-motion: reduce)' }, (ctx) => {
      if ((ctx.conditions as { reduceMotion: boolean }).reduceMotion) return
      gsap.fromTo(
        '[data-anim]',
        { autoAlpha: 0, y: 18 },
        { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.08, immediateRender: false }
      )
    })
  }, { scope: ref })

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
      <div className="aurora" aria-hidden />
      <div ref={ref} className="relative z-10 w-full max-w-sm">
        <div data-anim className="flex items-center gap-3 mb-8">
          <span className="inline-flex w-11 h-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-accent-500 shadow-glow">
            <Sparkles className="w-5 h-5 text-white" />
          </span>
          <h1 className="font-display text-2xl font-bold text-gradient">Vinculo</h1>
        </div>

        <div data-anim className="mb-6">
          <h2 className="font-display text-2xl font-semibold">Inicia sesión</h2>
          <p className="text-sm text-surface-200/70 mt-1">Entra con tu correo para continuar.</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4 glass rounded-xl2 p-5" data-anim>
          <Input
            label="Correo" type="email" name="email" autoComplete="email" required
            value={email} onChange={e => setEmail(e.target.value)}
            placeholder="tu@correo.com"
          />
          <Input
            label="Contraseña" type="password" name="password" autoComplete="current-password" required
            value={password} onChange={e => setPassword(e.target.value)}
            placeholder="••••••••"
          />
          <Button type="submit" size="lg" className="w-full" loading={loading}>Entrar</Button>
        </form>

        <div data-anim className="mt-6 flex items-center justify-center gap-4 text-xs text-surface-200/50">
          <span className="flex items-center gap-1.5"><Mail className="w-3 h-3" /> Email</span>
          <span className="flex items-center gap-1.5"><Lock className="w-3 h-3" /> Seguro</span>
        </div>

        <p data-anim className="mt-6 text-sm text-center text-surface-200/70">
          ¿Sin cuenta? <Link to="/register" className="text-brand-400 hover:underline font-medium">Crear cuenta</Link>
        </p>
      </div>
    </div>
  )
}
