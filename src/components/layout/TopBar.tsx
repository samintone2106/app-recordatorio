import { Link } from 'react-router-dom'
import { Settings, Sparkles } from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { useAuthStore } from '@/store/auth'

export function TopBar() {
  const profile = useAuthStore(s => s.profile)
  return (
    <header className="sticky top-0 z-30 glass border-b border-white/10">
      <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-display font-bold group">
          <span className="relative inline-flex items-center justify-center w-8 h-8 rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 shadow-glow transition-transform group-hover:scale-105">
            <Sparkles className="w-4 h-4 text-white" />
          </span>
          <span className="text-gradient text-lg tracking-tight">Vinculo</span>
        </Link>
        <div className="flex items-center gap-2">
          <Link
            to="/settings"
            className="p-2 rounded-xl hover:bg-white/5 transition active:scale-95"
            aria-label="Ajustes"
          >
            <Settings className="w-5 h-5" />
          </Link>
          <Link to="/settings" className="rounded-full ring-2 ring-white/10 hover:ring-brand-400/60 transition">
            <Avatar src={profile?.avatar_url} name={profile?.display_name ?? profile?.username} size="sm" />
          </Link>
        </div>
      </div>
    </header>
  )
}
