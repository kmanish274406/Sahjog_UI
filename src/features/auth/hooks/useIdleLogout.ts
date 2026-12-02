import { useEffect } from 'react'
import { env } from '@/config/env'
import { toast } from '@/store/toast.store'
import { signOut } from '../utils/session'

const EVENTS = ['mousedown', 'keydown', 'scroll', 'touchstart'] as const

/**
 * Signs the person out after `minutes` without a click, key press or scroll, matching the API's
 * refresh-token idle limit. A hidden tab is judged by the clock, not by timers, because browsers slow those down.
 */
export function useIdleLogout(minutes: number = env.idleLogoutMinutes) {
  useEffect(() => {
    const limit = minutes * 60_000
    let lastActive = Date.now()
    const touch = () => {
      lastActive = Date.now()
    }
    const check = () => {
      if (Date.now() - lastActive < limit) return
      const duration = minutes % 60 === 0 ? `${minutes / 60} hours` : `${minutes} minutes`
      toast.info(`You were signed out after ${duration} of inactivity.`)
      signOut()
    }

    for (const name of EVENTS) window.addEventListener(name, touch, { passive: true })
    document.addEventListener('visibilitychange', check)
    const timer = window.setInterval(check, 15_000)
    return () => {
      for (const name of EVENTS) window.removeEventListener(name, touch)
      document.removeEventListener('visibilitychange', check)
      window.clearInterval(timer)
    }
  }, [minutes])
}
