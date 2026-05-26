import { supabase } from '../lib/supabase'
import type { AdminUser } from '../types'

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw new Error(error.message)
  return data
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) throw new Error(error.message)
}

export async function getCurrentUser() {
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

export async function getAdminRole(userId: string): Promise<AdminUser | null> {
  const { data, error } = await supabase
    .from('admin_roles')
    .select('*')
    .eq('user_id', userId)
    .single()

  if (error) return null
  return data as AdminUser
}

export async function isAdmin(userId: string): Promise<boolean> {
  const role = await getAdminRole(userId)
  return role !== null
}

export async function isSuperAdmin(userId: string): Promise<boolean> {
  const role = await getAdminRole(userId)
  return role?.role === 'super_admin'
}

export function onAuthStateChange(callback: (user: Awaited<ReturnType<typeof getCurrentUser>>) => void) {
  return supabase.auth.onAuthStateChange((_event, session) => {
    callback(session?.user ?? null)
  })
}
