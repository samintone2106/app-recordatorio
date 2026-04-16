import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { Camera, Sparkles, X } from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { toast } from '@/components/ui/Toast'
import { signUpWithPassword } from './authService'

gsap.registerPlugin(useGSAP)

const MAX_AVATAR_BYTES = 2 * 1024 * 1024
const ALLOWED_AVATAR_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']

export function RegisterPage() {
  const nav = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add({ reduceMotion: '(prefers-reduced-motion: reduce)' }, (ctx) => {
      if ((ctx.conditions as { reduceMotion: boolean }).reduceMotion) return
      gsap.fromTo(
        '[data-anim]',
        { autoAlpha: 0, y: 18 },
        { autoAlpha: 1, y: 0, duration: 0.55, ease: 'power3.out', stagger: 0.07, immediateRender: false }
      )
    })
  }, { scope: rootRef })

  function onPickAvatar(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
      toast.error('Formato no válido. Usa JPG, PNG, WEBP o GIF.')
      return
    }
    if (file.size > MAX_AVATAR_BYTES) {
      toast.error('La imagen debe pesar menos de 2 MB.')
      return
    }
    if (avatarPreview) URL.revokeObjectURL(avatarPreview)
    setAvatarFile(file)
    setAvatarPreview(URL.createObjectURL(file))
  }

  function clearAvatar() {
    if (avatarPreview) URL.revokeObjectURL(avatarPreview)
    setAvatarFile(null)
    setAvatarPreview(null)
    if (fileRef.current) fileRef.current.value = ''
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!/^[a-z0-9_]{3,24}$/.test(username)) {
      toast.error('Usuario: 3-24 caracteres, letras, números o _')
      return
    }
    setLoading(true)
    try {
      await signUpWithPassword({ email, password, username, display_name: displayName, avatar: avatarFile })
      toast.success('Cuenta creada. Revisa tu correo si pedimos verificación.')
      nav('/', { replace: true })
    } catch (err) {
      toast.error((err as Error).message)
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
      <div className="aurora" aria-hidden />
      <div ref={rootRef} className="relative z-10 w-full max-w-sm">
        <div data-anim className="flex items-center gap-3 mb-8">
          <span className="inline-flex w-11 h-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-accent-500 shadow-glow">
            <Sparkles className="w-5 h-5 text-white" />
          </span>
          <h1 className="font-display text-2xl font-bold text-gradient">Vinculo</h1>
        </div>

        <div data-anim className="mb-6">
          <h2 className="font-display text-2xl font-semibold">Crear cuenta</h2>
          <p className="text-sm text-surface-200/70 mt-1">Tu usuario será tu código de invitación.</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4 glass rounded-xl2 p-5" data-anim>
          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="relative group rounded-full focus:outline-none focus:ring-4 focus:ring-brand-500/30"
              aria-label="Elegir foto de perfil"
            >
              <Avatar
                src={avatarPreview}
                name={displayName || username}
                size="xl"
                className="ring-2 ring-white/10 group-hover:ring-brand-400/60 transition"
              />
              <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50 opacity-0 group-hover:opacity-100 transition">
                <Camera className="w-6 h-6 text-white" />
              </span>
            </button>
            {avatarPreview ? (
              <button type="button" onClick={clearAvatar} className="inline-flex items-center gap-1 text-xs text-surface-200/70 hover:text-surface-50">
                <X className="w-3.5 h-3.5" /> Quitar foto
              </button>
            ) : (
              <p className="text-xs text-surface-200/60">Foto de perfil (opcional, máx 2 MB)</p>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={onPickAvatar}
            />
          </div>

          <Input label="Nombre visible" name="display_name" value={displayName} onChange={e => setDisplayName(e.target.value)} />
          <Input
            label="Usuario" name="username" hint="Usado como código único (p.ej. @josue)"
            value={username} onChange={e => setUsername(e.target.value.toLowerCase())} required
          />
          <Input
            label="Correo" type="email" name="email" autoComplete="email" required
            value={email} onChange={e => setEmail(e.target.value)}
          />
          <Input
            label="Contraseña" type="password" name="password" autoComplete="new-password" minLength={8} required
            value={password} onChange={e => setPassword(e.target.value)}
          />
          <Button type="submit" size="lg" className="w-full" loading={loading}>Crear cuenta</Button>
        </form>

        <p data-anim className="mt-6 text-sm text-center text-surface-200/70">
          ¿Ya tienes? <Link to="/login" className="text-brand-400 hover:underline font-medium">Iniciar sesión</Link>
        </p>
      </div>
    </div>
  )
}
