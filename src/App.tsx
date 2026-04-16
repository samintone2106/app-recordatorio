import { useEffect } from 'react'
import { RouterProvider } from 'react-router-dom'
import { router } from './router'
import { useAuthStore } from './store/auth'
import { useTheme } from './hooks/useTheme'

export default function App() {
  const init = useAuthStore(s => s.init)
  useTheme()
  useEffect(() => { void init() }, [init])
  return <RouterProvider router={router} />
}
