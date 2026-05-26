import type { Staff } from '../types'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { normalizeStaff } from './normalizers'

const STAFF_SELECT = `
  *,
  department:departments(*, data_source:data_sources(*), import_batch:import_batches(id,label,completed_at,status)),
  tags:staff_tags(tag:tags(*)),
  data_source:data_sources(*),
  import_batch:import_batches(id,label,completed_at,status)
`

function requireSupabase() {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.')
  }
}

const table = () => supabase.from('staff') as any

export async function getAllStaff(): Promise<Staff[]> {
  requireSupabase()

  const rows = await fetchAllStaffRows()
  return rows.map((row: unknown) => normalizeStaff(row as Record<string, unknown>))
}

async function fetchAllStaffRows() {
  const pageSize = 1000
  const rows: unknown[] = []

  for (let from = 0; ; from += pageSize) {
    const { data, error } = await table()
      .select(STAFF_SELECT)
      .eq('is_active', true)
      .eq('verification_status', 'verified')
      .order('sort_order', { ascending: true })
      .order('last_name', { ascending: true })
      .range(from, from + pageSize - 1)

    if (error) throw new Error(error.message)
    rows.push(...(data ?? []))
    if (!data || data.length < pageSize) break
  }

  return rows
}

export async function getStaffById(id: string): Promise<Staff | null> {
  requireSupabase()

  const { data, error } = await table()
    .select(STAFF_SELECT)
    .eq('id', id)
    .eq('is_active', true)
    .maybeSingle()

  if (error) throw new Error(error.message)
  return data ? normalizeStaff(data as Record<string, unknown>) : null
}

export async function getFeaturedStaffAsync(): Promise<Staff[]> {
  requireSupabase()

  const { data, error } = await table()
    .select(STAFF_SELECT)
    .eq('is_featured', true)
    .eq('is_active', true)
    .eq('verification_status', 'verified')
    .order('sort_order', { ascending: true })
    .limit(8)

  if (error) throw new Error(error.message)
  return (data ?? []).map((row: unknown) => normalizeStaff(row as Record<string, unknown>))
}

export async function getStaffByDepartmentAsync(departmentId: string): Promise<Staff[]> {
  requireSupabase()

  const { data, error } = await table()
    .select(STAFF_SELECT)
    .eq('department_id', departmentId)
    .eq('is_active', true)
    .eq('verification_status', 'verified')
    .order('sort_order', { ascending: true })
    .order('last_name', { ascending: true })

  if (error) throw new Error(error.message)
  return (data ?? []).map((row: unknown) => normalizeStaff(row as Record<string, unknown>))
}

export async function createStaff(data: Partial<Staff>): Promise<Staff> {
  requireSupabase()

  const { data: result, error } = await table()
    .insert({
      first_name: data.first_name!,
      last_name: data.last_name!,
      title: data.title!,
      department_id: data.department_id!,
      email: data.email,
      phone: data.phone,
      office_location: data.office_location,
      office_hours: data.office_hours,
      bio: data.bio,
      image_url: data.image_url,
      is_featured: data.is_featured ?? false,
      is_active: data.is_active ?? true,
      sort_order: data.sort_order ?? 99,
      source_url: data.source_url,
      last_verified_at: data.last_verified_at,
      confidence_score: data.confidence_score ?? 0.75,
      verification_status: data.verification_status ?? 'needs_review',
    })
    .select(STAFF_SELECT)
    .single()

  if (error) throw new Error(error.message)
  return normalizeStaff(result as Record<string, unknown>)
}

export async function updateStaff(id: string, data: Partial<Staff>): Promise<Staff> {
  requireSupabase()

  const { data: result, error } = await table()
    .update(data)
    .eq('id', id)
    .select(STAFF_SELECT)
    .single()

  if (error) throw new Error(error.message)
  return normalizeStaff(result as Record<string, unknown>)
}

export async function deleteStaff(id: string): Promise<void> {
  requireSupabase()

  const { error } = await table()
    .update({ is_active: false, verification_status: 'archived' })
    .eq('id', id)

  if (error) throw new Error(error.message)
}
