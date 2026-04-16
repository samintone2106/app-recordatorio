import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import {
  Flame, Sparkles, Users, BookOpen, Dumbbell, Bell,
  ArrowRight, Heart, BookOpenCheck
} from 'lucide-react'
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { Spinner } from '@/components/ui/Spinner'
import { toast } from '@/components/ui/Toast'
import { useAuth } from '@/hooks/useAuth'
import { useReveal } from '@/hooks/useReveal'
import { useRelationshipStore } from '@/store/relationship'
import { listMyRelationships } from '@/features/relationships/relationshipService'
import { listReminders } from '@/features/reminders/reminderService'
import { listDevotionals, generateDailyDevotional } from '@/features/devotionals/devotionalService'
import type { Devotional, Reminder } from '@/types/database'

gsap.registerPlugin(useGSAP)

export function HomePage() {
  const { profile } = useAuth()
  const setList = useRelationshipStore(s => s.setList)
  const list = useRelationshipStore(s => s.list)
  const [reminder, setReminder] = useState<Reminder | null>(null)
  const [devotional, setDevotional] = useState<Devotional | null>(null)
  const [loading, setLoading] = useState(true)
  const [genLoading, setGenLoading] = useState(false)

  useEffect(() => { (async () => {
    try {
      const [rels, rems, devs] = await Promise.all([
        listMyRelationships(), listReminders(), listDevotionals()
      ])
      setList(rels)
      setReminder(rems.find(r => r.active) ?? null)
      setDevotional(devs[0] ?? null)
    } catch (e) { toast.error((e as Error).message) }
    finally { setLoading(false) }
  })() }, [setList])

  async function onGenerateDevo() {
    setGenLoading(true)
    try {
      const d = await generateDailyDevotional()
      setDevotional(d)
      toast.success('Devocional listo')
    } catch (e) { toast.error((e as Error).message) }
    finally { setGenLoading(false) }
  }

  const revealRef = useReveal<HTMLDivElement>([loading])

  if (loading) return <div className="flex justify-center py-12"><Spinner /></div>

  const greeting = hourGreeting()
  const name = profile?.display_name ?? profile?.username ?? ''

  return (
    <div ref={revealRef} className="space-y-6">
      <Hero greeting={greeting} name={name} />

      <StreakCard />

      <Card data-reveal className="overflow-hidden">
        <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-accent-500/20 blur-3xl" aria-hidden />
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="inline-flex w-7 h-7 rounded-lg bg-gradient-to-br from-brand-500 to-accent-500 items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </span>
            Devocional de hoy
          </CardTitle>
          <Badge tone="brand"><Sparkles className="w-3 h-3" />IA</Badge>
        </CardHeader>
        <CardBody>
          {devotional ? (
            <div className="space-y-3">
              <p className="text-xs uppercase tracking-wider text-brand-300 font-semibold">{devotional.verse_reference}</p>
              <p className="font-display text-xl font-semibold leading-tight">{devotional.title}</p>
              <p className="line-clamp-3 text-surface-200/80 leading-relaxed">{devotional.content}</p>
              <Link to="/devotionals">
                <Button size="sm" variant="secondary" className="mt-2 group">
                  Leer completo
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </Button>
              </Link>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <p className="text-sm text-surface-200/80 font-medium">Aún no tienes devocional de hoy</p>
                <p className="text-xs text-surface-200/60 mt-0.5">Genera uno en segundos con IA.</p>
              </div>
              <Button size="sm" onClick={onGenerateDevo} loading={genLoading}>
                <Sparkles className="w-4 h-4" />Generar
              </Button>
            </div>
          )}
        </CardBody>
      </Card>

      <div data-reveal>
        <SectionTitle title="Accesos rápidos" />
        <div className="grid grid-cols-2 gap-3">
          <QuickTile
            to="/relations"
            icon={<Users className="w-5 h-5" />}
            title="Vínculos"
            subtitle={`${list.length} activo${list.length === 1 ? '' : 's'}`}
            gradient="from-brand-500/20 to-brand-700/10"
            iconBg="from-brand-400 to-brand-600"
          />
          <QuickTile
            to="/routines"
            icon={<Dumbbell className="w-5 h-5" />}
            title="Rutinas"
            subtitle="Entrena hoy"
            gradient="from-emerald-500/20 to-emerald-700/10"
            iconBg="from-emerald-400 to-emerald-600"
          />
          <QuickTile
            to="/devotionals"
            icon={<BookOpen className="w-5 h-5" />}
            title="Devocional"
            subtitle="Crece en fe"
            gradient="from-accent-500/20 to-accent-600/10"
            iconBg="from-accent-400 to-accent-600"
          />
          <QuickTile
            to="/reminders"
            icon={<Bell className="w-5 h-5" />}
            title="Alarmas"
            subtitle={reminder ? `Próxima ${reminder.time.slice(0,5)}` : 'Sin activas'}
            gradient="from-amber-500/20 to-amber-700/10"
            iconBg="from-amber-400 to-amber-600"
          />
        </div>
      </div>

      {list.length > 0 && (
        <Card data-reveal>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="w-4 h-4 text-rose-400" /> Tus vínculos
            </CardTitle>
            <Link to="/relations" className="text-xs text-brand-300 hover:underline flex items-center gap-1">
              Ver todos <ArrowRight className="w-3 h-3" />
            </Link>
          </CardHeader>
          <CardBody className="flex gap-4 overflow-x-auto pb-1 -mx-1 px-1 snap-x">
            {list.map(r => (
              <Link
                key={r.relationship.id}
                to={`/relations/${r.relationship.id}`}
                className="flex flex-col items-center gap-1 min-w-16 snap-start group"
              >
                <div className="relative">
                  <div className="absolute inset-0 rounded-full bg-gradient-to-br from-brand-500 to-accent-500 blur-md opacity-0 group-hover:opacity-60 transition" />
                  <Avatar
                    src={r.other.avatar_url}
                    name={r.other.display_name ?? r.other.username}
                    size="lg"
                    className="relative ring-2 ring-white/10 group-hover:ring-brand-400/60 transition"
                  />
                </div>
                <span className="text-xs truncate max-w-20 text-surface-100/90">
                  {r.other.display_name ?? r.other.username}
                </span>
              </Link>
            ))}
          </CardBody>
        </Card>
      )}

      <Card data-reveal className="bg-gradient-to-br from-brand-600/20 via-surface-900/60 to-accent-500/20 border-white/10">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-white/10 backdrop-blur">
            <BookOpenCheck className="w-6 h-6 text-brand-200" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-display font-semibold">Lee la Biblia</p>
            <p className="text-xs text-surface-200/70">Busca un versículo o guarda favoritos.</p>
          </div>
          <Link to="/bible">
            <Button size="sm" variant="outline" className="group">
              Abrir <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  )
}

function Hero({ greeting, name }: { greeting: string; name: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add({ reduceMotion: '(prefers-reduced-motion: reduce)' }, (ctx) => {
      if ((ctx.conditions as { reduceMotion: boolean }).reduceMotion) return
      const tl = gsap.timeline({ defaults: { ease: 'power3.out', immediateRender: false } })
      tl.fromTo('[data-hero-greet]', { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5 })
        .fromTo('[data-hero-name]', { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6 }, '-=0.35')
        .fromTo('[data-hero-sub]', { y: 10, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.45 }, '-=0.35')
    })
  }, { scope: ref })

  return (
    <div ref={ref} className="pt-2">
      <p data-hero-greet className="text-sm text-surface-200/70">{greeting},</p>
      <h1 data-hero-name className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
        <span className="text-gradient">{name || 'amigo'}</span>
      </h1>
      <p data-hero-sub className="text-sm text-surface-200/60 mt-1">
        Esto es lo que tienes para hoy.
      </p>
    </div>
  )
}

function StreakCard() {
  const ref = useRef<HTMLDivElement>(null)
  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add(
      {
        isDesktop: '(min-width: 768px)',
        reduceMotion: '(prefers-reduced-motion: reduce)'
      },
      (ctx) => {
        const { isDesktop, reduceMotion } = ctx.conditions as {
          isDesktop: boolean
          reduceMotion: boolean
        }
        if (reduceMotion) return
        gsap.to(ref.current?.querySelector('[data-flame]') ?? '', {
          scale: 1.12,
          duration: isDesktop ? 1.4 : 1.8,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1
        })
      }
    )
  }, { scope: ref })

  return (
    <Card
      ref={ref}
      data-reveal
      className="relative overflow-hidden border-brand-500/20 bg-gradient-to-br from-brand-600/30 via-surface-900/40 to-accent-500/20"
    >
      <div className="absolute -top-20 -left-20 w-60 h-60 rounded-full bg-brand-500/25 blur-3xl" aria-hidden />
      <div className="relative flex items-center gap-4">
        <div
          data-flame
          className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-400 to-rose-500 shadow-glow animate-pulse-glow"
        >
          <Flame className="w-6 h-6 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[11px] uppercase tracking-[0.18em] text-brand-200/80 font-semibold">Tu racha</p>
          <p className="font-display text-2xl font-bold leading-tight">Sigue así hoy</p>
          <p className="text-xs text-surface-200/70 mt-0.5">Cada pequeño paso suma.</p>
        </div>
      </div>
    </Card>
  )
}

function SectionTitle({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-3 mb-3">
      <h2 className="font-display text-base font-semibold text-surface-100">{title}</h2>
      <span className="flex-1 h-px hairline" />
    </div>
  )
}

function QuickTile({
  to, icon, title, subtitle, gradient, iconBg
}: {
  to: string
  icon: ReactNode
  title: string
  subtitle: string
  gradient: string
  iconBg: string
}) {
  return (
    <Link to={to} className="group">
      <div className={`relative overflow-hidden rounded-xl2 p-4 glass transition duration-300 group-hover:-translate-y-0.5 group-hover:shadow-glow group-active:scale-[0.98]`}>
        <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-70 group-hover:opacity-100 transition`} aria-hidden />
        <div className="relative flex items-center gap-3">
          <span className={`inline-flex w-10 h-10 items-center justify-center rounded-xl bg-gradient-to-br ${iconBg} text-white shadow-glow`}>
            {icon}
          </span>
          <div className="min-w-0">
            <p className="font-display font-semibold truncate">{title}</p>
            <p className="text-xs text-surface-200/70 truncate">{subtitle}</p>
          </div>
        </div>
      </div>
    </Link>
  )
}

function hourGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Buenos días'
  if (h < 19) return 'Buenas tardes'
  return 'Buenas noches'
}
