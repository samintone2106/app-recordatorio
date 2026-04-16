import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from 'react'
import {
  LogOut, Moon, Sun, Monitor, Bell, Camera, User as UserIcon,
  Globe, ShieldCheck, Info, Check, Pencil
} from 'lucide-react'
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Avatar } from '@/components/ui/Avatar'
import { Input, Textarea, Select } from '@/components/ui/Input'
import { toast } from '@/components/ui/Toast'
import { useAuth } from '@/hooks/useAuth'
import { useReveal } from '@/hooks/useReveal'
import { useUIStore } from '@/store/ui'
import { useAuthStore } from '@/store/auth'
import { subscribeToPush, requestNotificationPermission } from '@/services/notifications'
import { supabase } from '@/lib/supabase'
import { uploadAvatar } from '@/features/auth/authService'

const MAX_AVATAR_BYTES = 2 * 1024 * 1024
const ALLOWED_AVATAR_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']

const TIMEZONES = [
  'UTC', 'America/Mexico_City', 'America/Bogota', 'America/Lima', 'America/Santiago',
  'America/Argentina/Buenos_Aires', 'America/Caracas', 'America/New_York', 'America/Los_Angeles',
  'Europe/Madrid', 'Europe/London'
]

export function SettingsPage() {
  const { profile, user, signOut } = useAuth()
  const refreshProfile = useAuthStore(s => s.refreshProfile)
  const theme = useUIStore(s => s.theme)
  const setTheme = useUIStore(s => s.setTheme)

  const revealRef = useReveal<HTMLDivElement>()
  const fileRef = useRef<HTMLInputElement>(null)

  const [displayName, setDisplayName] = useState(profile?.display_name ?? '')
  const [bio, setBio] = useState(profile?.bio ?? '')
  const [timezone, setTimezone] = useState(profile?.timezone ?? 'UTC')
  const [savingProfile, setSavingProfile] = useState(false)
  const [uploading, setUploading] = useState(false)

  const [notifPermission, setNotifPermission] = useState<NotificationPermission>(
    typeof Notification !== 'undefined' ? Notification.permission : 'default'
  )
  const [enablingNotif, setEnablingNotif] = useState(false)

  useEffect(() => {
    setDisplayName(profile?.display_name ?? '')
    setBio(profile?.bio ?? '')
    setTimezone(profile?.timezone ?? 'UTC')
  }, [profile?.id, profile?.display_name, profile?.bio, profile?.timezone])

  const dirty =
    (displayName || '') !== (profile?.display_name ?? '') ||
    (bio || '') !== (profile?.bio ?? '') ||
    (timezone || 'UTC') !== (profile?.timezone ?? 'UTC')

  async function saveProfile() {
    if (!user) return
    setSavingProfile(true)
    try {
      const { error } = await supabase.from('users').update({
        display_name: displayName || null,
        bio: bio || null,
        timezone
      }).eq('id', user.id)
      if (error) throw error
      await refreshProfile()
      toast.success('Perfil actualizado')
    } catch (e) { toast.error((e as Error).message) }
    finally { setSavingProfile(false) }
  }

  async function onPickAvatar(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !user) return
    if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
      toast.error('Formato no válido. Usa JPG, PNG, WEBP o GIF.')
      return
    }
    if (file.size > MAX_AVATAR_BYTES) {
      toast.error('La imagen debe pesar menos de 2 MB.')
      return
    }
    setUploading(true)
    try {
      const url = await uploadAvatar(user.id, file)
      const { error } = await supabase.from('users').update({ avatar_url: url }).eq('id', user.id)
      if (error) throw error
      await refreshProfile()
      toast.success('Foto actualizada')
    } catch (e) { toast.error((e as Error).message) }
    finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  async function enableNotifications() {
    if (!user) return
    setEnablingNotif(true)
    try {
      const perm = await requestNotificationPermission()
      setNotifPermission(perm)
      if (perm !== 'granted') {
        toast.error('Permiso de notificaciones denegado')
        return
      }
      await subscribeToPush(user.id)
      toast.success('Notificaciones activadas')
    } catch (e) { toast.error((e as Error).message) }
    finally { setEnablingNotif(false) }
  }

  return (
    <div ref={revealRef} className="space-y-6">
      <div data-reveal>
        <h2 className="font-display text-3xl font-bold tracking-tight">Ajustes</h2>
        <p className="text-sm text-surface-200/70 mt-1">Personaliza tu perfil y tu experiencia.</p>
      </div>

      {/* Tarjeta de perfil con foto */}
      <Card data-reveal className="relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-56 h-56 rounded-full bg-brand-500/20 blur-3xl" aria-hidden />
        <div className="relative flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="relative group rounded-full focus:outline-none focus:ring-4 focus:ring-brand-500/30"
              aria-label="Cambiar foto de perfil"
              disabled={uploading}
            >
              <Avatar
                src={profile?.avatar_url}
                name={profile?.display_name ?? profile?.username}
                size="xl"
                className="ring-2 ring-white/10"
              />
              <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50 opacity-0 group-hover:opacity-100 transition">
                <Camera className="w-6 h-6 text-white" />
              </span>
              {uploading && (
                <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/60">
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                </span>
              )}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={onPickAvatar}
            />
            <div className="min-w-0">
              <p className="font-display font-semibold text-xl truncate">
                {profile?.display_name ?? profile?.username ?? 'Tu perfil'}
              </p>
              <p className="text-sm text-brand-300 truncate">@{profile?.username}</p>
              <p className="text-xs text-surface-200/50 mt-0.5 truncate">{profile?.email}</p>
            </div>
          </div>
          <div className="sm:ml-auto">
            <Button size="sm" variant="outline" onClick={() => fileRef.current?.click()} loading={uploading}>
              <Camera className="w-4 h-4" /> Cambiar foto
            </Button>
          </div>
        </div>
      </Card>

      {/* Editar información */}
      <Card data-reveal>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserIcon className="w-4 h-4 text-brand-300" /> Información
          </CardTitle>
          {dirty && (
            <span className="text-[11px] text-amber-300 flex items-center gap-1">
              <Pencil className="w-3 h-3" /> Sin guardar
            </span>
          )}
        </CardHeader>
        <CardBody className="space-y-4">
          <Input
            label="Nombre visible"
            value={displayName}
            onChange={e => setDisplayName(e.target.value)}
            placeholder="Cómo quieres que te vean"
          />
          <Textarea
            label="Bio"
            value={bio}
            onChange={e => setBio(e.target.value)}
            placeholder="Cuéntanos algo sobre ti"
            maxLength={200}
          />
          <Select
            label="Zona horaria"
            value={timezone}
            onChange={e => setTimezone(e.target.value)}
            options={TIMEZONES.map(tz => ({ label: tz, value: tz }))}
          />
          <div className="flex items-center justify-end gap-2 pt-1">
            <Button
              size="sm"
              variant="ghost"
              disabled={!dirty || savingProfile}
              onClick={() => {
                setDisplayName(profile?.display_name ?? '')
                setBio(profile?.bio ?? '')
                setTimezone(profile?.timezone ?? 'UTC')
              }}
            >
              Descartar
            </Button>
            <Button size="sm" onClick={saveProfile} loading={savingProfile} disabled={!dirty}>
              <Check className="w-4 h-4" /> Guardar
            </Button>
          </div>
        </CardBody>
      </Card>

      {/* Apariencia */}
      <Card data-reveal>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Monitor className="w-4 h-4 text-brand-300" /> Apariencia
          </CardTitle>
        </CardHeader>
        <CardBody className="grid grid-cols-3 gap-2">
          <ThemeBtn active={theme === 'light'} onClick={() => setTheme('light')} icon={<Sun className="w-4 h-4" />}>Claro</ThemeBtn>
          <ThemeBtn active={theme === 'dark'} onClick={() => setTheme('dark')} icon={<Moon className="w-4 h-4" />}>Oscuro</ThemeBtn>
          <ThemeBtn active={theme === 'system'} onClick={() => setTheme('system')} icon={<Monitor className="w-4 h-4" />}>Sistema</ThemeBtn>
        </CardBody>
      </Card>

      {/* Notificaciones */}
      <Card data-reveal>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-brand-300" /> Notificaciones
          </CardTitle>
          <NotifBadge permission={notifPermission} />
        </CardHeader>
        <CardBody className="space-y-3">
          <p className="text-sm text-surface-200/70">
            Recibe alertas de recordatorios, mensajes y devocionales diarios.
          </p>
          <Button
            variant={notifPermission === 'granted' ? 'secondary' : 'primary'}
            onClick={enableNotifications}
            loading={enablingNotif}
            disabled={notifPermission === 'denied'}
            className="w-full sm:w-auto"
          >
            <Bell className="w-4 h-4" />
            {notifPermission === 'granted' ? 'Volver a suscribir' : 'Activar notificaciones'}
          </Button>
          {notifPermission === 'denied' && (
            <p className="text-xs text-rose-300">
              El navegador denegó el permiso. Actívalo manualmente en los ajustes del sitio.
            </p>
          )}
        </CardBody>
      </Card>

      {/* Info y ayuda */}
      <Card data-reveal>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="w-4 h-4 text-brand-300" /> Acerca de
          </CardTitle>
        </CardHeader>
        <CardBody className="divide-y divide-white/5">
          <InfoRow icon={<Globe className="w-4 h-4" />} label="Versión" value="0.1.0" />
          <InfoRow icon={<ShieldCheck className="w-4 h-4" />} label="Privacidad" value="RLS activado" />
        </CardBody>
      </Card>

      <div data-reveal className="pt-1">
        <Button variant="danger" className="w-full" onClick={signOut}>
          <LogOut className="w-4 h-4" /> Cerrar sesión
        </Button>
      </div>
    </div>
  )
}

function ThemeBtn({ children, active, onClick, icon }: {
  children: ReactNode; active: boolean; onClick: () => void; icon: ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className={`relative flex flex-col items-center gap-1.5 py-3.5 rounded-xl border transition active:scale-[0.97] ${
        active
          ? 'bg-gradient-to-br from-brand-500/20 to-accent-500/10 border-brand-400/60 text-brand-200 shadow-glow'
          : 'border-white/10 hover:bg-white/5 hover:border-white/20 text-surface-100'
      }`}
    >
      {icon}
      <span className="text-xs font-medium">{children}</span>
      {active && <span className="absolute top-1.5 right-1.5"><Check className="w-3.5 h-3.5 text-brand-300" /></span>}
    </button>
  )
}

function NotifBadge({ permission }: { permission: NotificationPermission }) {
  const label =
    permission === 'granted' ? 'Activadas' :
    permission === 'denied' ? 'Denegadas' : 'Sin configurar'
  const cls =
    permission === 'granted' ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' :
    permission === 'denied' ? 'bg-rose-500/15 text-rose-300 border-rose-500/30' :
    'bg-white/5 text-surface-200 border-white/10'
  return (
    <span className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${cls}`}>{label}</span>
  )
}

function InfoRow({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
      <span className="text-surface-200/60">{icon}</span>
      <span className="flex-1 text-sm">{label}</span>
      <span className="text-sm text-surface-200/70">{value}</span>
    </div>
  )
}
