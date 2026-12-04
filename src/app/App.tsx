import { useEffect, useState } from 'react'
import { RouterProvider } from 'react-router-dom'
import { Spinner } from '@/components/ui/Spinner'
import { ApiError } from '@/lib/api-error'
import { restoreWebSession } from '@/api/http'
import { useAuthStore } from '@/features/auth/store/auth.store'
import { AppProviders } from './providers/AppProviders'
import { router } from './router/router'

export function App() {
  return (
    <AppProviders>
      <RestoreSession />
    </AppProviders>
  )
}

function RestoreSession() {
  const user = useAuthStore((state) => state.user)
  const token = useAuthStore((state) => state.token)
  const [attempt, setAttempt] = useState(0)
  const [status, setStatus] = useState<'loading' | 'ready' | 'retry'>('loading')

  useEffect(() => {
    let active = true
    if (!user || token)
      return () => {
        active = false
      }

    void restoreWebSession()
      .then(() => {
        if (active) setStatus('ready')
      })
      .catch((error: unknown) => {
        if (!active) return
        setStatus(error instanceof ApiError && error.status === 401 ? 'ready' : 'retry')
      })

    return () => {
      active = false
    }
  }, [attempt, token, user])

  if (!user || token) return <RouterProvider router={router} />
  if (status === 'loading') return <Spinner label="Restoring your session" />
  if (status === 'retry')
    return (
      <main>
        <p>Unable to restore your session. Check your connection and try again.</p>
        <button
          onClick={() => {
            setStatus('loading')
            setAttempt((value) => value + 1)
          }}
        >
          Retry
        </button>
      </main>
    )
  return <RouterProvider router={router} />
}
