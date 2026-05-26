import type { Department } from '../types'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { normalizeDepartment } from './normalizers'

const DEPARTMENT_SELECT = `
  *,
  data_source:data_sources(*),
  import_batch:import_batches(id,label,completed_at,status),
  staff(*, tags:staff_tags(tag:tags(*)), data_source:data_sources(*), import_batch:import_batches(id,label,completed_at,status))
`

const DEPARTMENT_BASE_SELECT = `
  *,
  data_source:data_sources(*),
  import_batch:import_batches(id,label,completed_at,status)
`

function requireSupabase() {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.')
  }
}

const table = () => supabase.from('departments') as any

export async function getAllDepartments(): Promise<Department[]> {
  requireSupabase()

  const { data, error } = await table()
    .select(DEPARTMENT_BASE_SELECT)
    .eq('verification_status', 'verified')
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true })

  if (error) throw new Error(error.message)
  return (data ?? []).map((row: unknown) => normalizeDepartment(row as Record<string, unknown>))
}

export async function getDepartmentBySlug(slug: string): Promise<Department | null> {
  requireSupabase()

  const { data, error } = await table()
    .select(DEPARTMENT_SELECT)
    .eq('slug', slug)
    .maybeSingle()

  if (error) throw new Error(error.message)
  return data ? normalizeDepartment(data as Record<string, unknown>) : null
}

export async function getDepartmentById(id: string): Promise<Department | null> {
  requireSupabase()

  const { data, error } = await table()
    .select(DEPARTMENT_SELECT)
    .eq('id', id)
    .maybeSingle()

  if (error) throw new Error(error.message)
  return data ? normalizeDepartment(data as Record<string, unknown>) : null
}

export async function getFeaturedDepartmentsAsync(): Promise<Department[]> {
  requireSupabase()

  const { data, error } = await table()
    .select(DEPARTMENT_BASE_SELECT)
    .eq('is_featured', true)
    .eq('verification_status', 'verified')
    .order('sort_order', { ascending: true })
    .limit(6)

  if (error) throw new Error(error.message)
  return (data ?? []).map((row: unknown) => normalizeDepartment(row as Record<string, unknown>))
}

export async function createDepartment(data: Partial<Department>): Promise<Department> {
  requireSupabase()

  const { data: result, error } = await table()
    .insert({
      name: data.name!,
      slug: data.slug!,
      short_name: data.short_name,
      description: data.description!,
      overview: data.overview,
      location: data.location!,
      phone: data.phone,
      email: data.email,
      website_url: data.website_url,
      image_url: data.image_url,
      is_featured: data.is_featured ?? false,
      sort_order: data.sort_order ?? 99,
      source_url: data.source_url,
      last_verified_at: data.last_verified_at,
      confidence_score: data.confidence_score ?? 0.75,
      verification_status: data.verification_status ?? 'needs_review',
    })
    .select('*, data_source:data_sources(*), import_batch:import_batches(id,label,completed_at,status)')
    .single()

  if (error) throw new Error(error.message)
  return normalizeDepartment(result as Record<string, unknown>)
}

export async function updateDepartment(id: string, data: Partial<Department>): Promise<Department> {
  requireSupabase()

  const { data: result, error } = await table()
    .update(data)
    .eq('id', id)
    .select('*, data_source:data_sources(*), import_batch:import_batches(id,label,completed_at,status)')
    .single()

  if (error) throw new Error(error.message)
  return normalizeDepartment(result as Record<string, unknown>)
}

export async function deleteDepartment(id: string): Promise<void> {
  requireSupabase()

  const { error } = await table()
    .update({ verification_status: 'archived' })
    .eq('id', id)

  if (error) throw new Error(error.message)
}
