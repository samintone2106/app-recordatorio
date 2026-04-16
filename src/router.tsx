import { Navigate, Outlet, createBrowserRouter } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { useAuth } from '@/hooks/useAuth'
import { Spinner } from '@/components/ui/Spinner'

import { LoginPage } from '@/features/auth/LoginPage'
import { RegisterPage } from '@/features/auth/RegisterPage'
import { HomePage } from '@/features/home/HomePage'
import { RelationshipsPage } from '@/features/relationships/RelationshipsPage'
import { RelationshipDetailPage } from '@/features/relationships/RelationshipDetailPage'
import { ChatPage } from '@/features/chat/ChatPage'
import { RoutinesPage } from '@/features/routines/RoutinesPage'
import { RoutineDetailPage } from '@/features/routines/RoutineDetailPage'
import { DevotionalsPage } from '@/features/devotionals/DevotionalsPage'
import { RemindersPage } from '@/features/reminders/RemindersPage'
import { BiblePage } from '@/features/bible/BiblePage'
import { SettingsPage } from '@/features/settings/SettingsPage'

function Protected() {
  const { loading, isAuthenticated } = useAuth()
  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner /></div>
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <AppShell><Outlet /></AppShell>
}

function Public() {
  const { loading, isAuthenticated } = useAuth()
  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner /></div>
  if (isAuthenticated) return <Navigate to="/" replace />
  return <Outlet />
}

export const router = createBrowserRouter([
  {
    element: <Public />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> }
    ]
  },
  {
    element: <Protected />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/relations', element: <RelationshipsPage /> },
      { path: '/relations/:id', element: <RelationshipDetailPage /> },
      { path: '/chat/:id', element: <ChatPage /> },
      { path: '/routines', element: <RoutinesPage /> },
      { path: '/routines/:id', element: <RoutineDetailPage /> },
      { path: '/devotionals', element: <DevotionalsPage /> },
      { path: '/reminders', element: <RemindersPage /> },
      { path: '/bible', element: <BiblePage /> },
      { path: '/settings', element: <SettingsPage /> },
      { path: '*', element: <Navigate to="/" replace /> }
    ]
  }
])
