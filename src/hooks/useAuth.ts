import { useState, useEffect } from 'react'
import type { User } from '@supabase/supabase-js'
import type { AdminUser } from '../types'
import { supabase, isDemoMode } from '../lib/supabase'
import { getAdminRole } from '../services/auth'

interface AuthState {
  user: User | null
  adminRole: AdminUser | null
  isLoading: boolean
  isAdmin: boolean
  isSuperAdmin: boolean
}

export function useAuth(): AuthState {
  const [user, setUser] = useState<User | null>(null)
  const [adminRole, setAdminRole] = useState<AdminUser | null>(null)
  const [isLoading, setIsLoading] = useState(!isDemoMode)

  useEffect(() => {
    if (isDemoMode) return

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      if (session?.user) {
        getAdminRole(session.user.id).then(setAdminRole)
      }
      setIsLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setUser(session?.user ?? null)
        if (session?.user) {
          const role = await getAdminRole(session.user.id)
          setAdminRole(role)
        } else {
          setAdminRole(null)
        }
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  return {
    user,
    adminRole,
    isLoading,
    isAdmin: adminRole !== null,
    isSuperAdmin: adminRole?.role === 'super_admin',
  }
}
