import type { Staff, Department, Service, SearchResult, SearchFilters } from '../types'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { normalizeDepartment } from './normalizers'
import { normalizeStaff } from './normalizers'

const STAFF_SELECT = `
  *,
  department:departments(*, data_source:data_sources(*), import_batch:import_batches(id,label,completed_at,status)),
  tags:staff_tags(tag:tags(*)),
  data_source:data_sources(*),
  import_batch:import_batches(id,label,completed_at,status)
`

const DEPARTMENT_SELECT = `
  *,
  data_source:data_sources(*),
  import_batch:import_batches(id,label,completed_at,status)
`

const staffTable = () => supabase.from('staff') as any
const departmentTable = () => supabase.from('departments') as any
const serviceTable = () => supabase.from('services') as any
const searchLogTable = () => supabase.from('search_logs') as any

const KEYWORD_ROUTES: Record<string, string[]> = {
  'financial aid': ['financial-aid', 'fafsa', 'scholarships'],
  fafsa: ['fafsa', 'financial-aid'],
  scholarship: ['scholarships', 'financial-aid'],
  'lost scholarship': ['scholarships', 'financial-aid'],
  'change major': ['change-major', 'academic-advising'],
  'switch major': ['change-major', 'academic-advising'],
  parking: ['parking'],
  'parking pass': ['parking'],
  'parking ticket': ['parking'],
  'parking tickets': ['parking'],
  citation: ['parking'],
  citations: ['parking'],
  housing: ['housing', 'residential-life'],
  dorm: ['housing', 'residential-life'],
  transcript: ['transcripts', 'registration'],
  graduation: ['graduation', 'registration'],
  registration: ['registration'],
  cybersecurity: ['cybersecurity', 'academic-advising'],
  cis: ['academic-advising', 'cybersecurity'],
  advisor: ['academic-advising'],
  advising: ['academic-advising'],
  counselor: ['student-health'],
  counseling: ['student-health'],
  therapist: ['student-health'],
  tuition: ['tuition-billing'],
  billing: ['tuition-billing'],
  'it help': ['it-support'],
  wifi: ['it-support'],
  career: ['career-services'],
  internship: ['career-services'],
  health: ['student-health'],
  'graduate school': ['graduate-school'],
}

export async function search(
  query: string,
  filters: SearchFilters = {}
): Promise<SearchResult[]> {
  if (!query.trim()) return []
  if (!isSupabaseConfigured) {
    throw new Error('Supabase is not configured. DawgDirectory is real-data-only by default.')
  }

  const allowedTypes = filters.type ?? ['staff', 'department', 'service']
  const q = query.trim()
  const like = `%${q.replaceAll('%', '').replaceAll(',', ' ')}%`
  const keywordBoosts = getKeywordBoosts(q.toLowerCase())

  const requests: Promise<SearchResult[]>[] = []

  if (allowedTypes.includes('staff')) {
    requests.push(searchStaff(like, keywordBoosts, filters))
  }

  if (allowedTypes.includes('department')) {
    requests.push(searchDepartments(like, keywordBoosts))
  }

  if (allowedTypes.includes('service')) {
    requests.push(searchServices(like, keywordBoosts))
  }

  const results = (await Promise.all(requests)).flat()
  const seen = new Set<string>()
  const deduped = results
    .sort((a, b) => b.score - a.score)
    .filter(result => {
      const key = `${result.type}:${result.item.id}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    .slice(0, 24)

  await searchLogTable().insert({
    query: q,
    results_count: deduped.length,
  })

  return deduped
}

async function searchStaff(
  like: string,
  boosts: string[],
  filters: SearchFilters
): Promise<SearchResult[]> {
  let query = staffTable()
    .select(STAFF_SELECT)
    .eq('is_active', true)
    .eq('verification_status', 'verified')
    .or(`full_name.ilike.${like},title.ilike.${like},bio.ilike.${like},email.ilike.${like},office_location.ilike.${like}`)
    .limit(18)

  if (filters.department) {
    query = query.eq('department_id', filters.department)
  }

  const { data, error } = await query
  if (error) throw new Error(error.message)

  const rows = [...(data ?? [])]
  if (boosts.length > 0) {
    const taggedRows = await searchStaffByTagSlugs(boosts, filters)
    rows.push(...taggedRows)
  }

  return rows.map((row: unknown) => {
    const staff = normalizeStaff(row as Record<string, unknown>)
    return {
      type: 'staff' as const,
      score: scoreStaff(staff, boosts),
      item: staff,
    }
  })
}

async function searchStaffByTagSlugs(
  tagSlugs: string[],
  filters: SearchFilters
): Promise<unknown[]> {
  const { data: tags, error: tagError } = await (supabase.from('tags') as any)
    .select('id')
    .in('slug', tagSlugs)

  if (tagError) throw new Error(tagError.message)
  const tagIds = (tags ?? []).map((tag: { id: string }) => tag.id)
  if (tagIds.length === 0) return []

  const { data: links, error: linkError } = await (supabase.from('staff_tags') as any)
    .select('staff_id')
    .in('tag_id', tagIds)

  if (linkError) throw new Error(linkError.message)
  const staffIds = [...new Set((links ?? []).map((link: { staff_id: string }) => link.staff_id))]
  if (staffIds.length === 0) return []

  let query = staffTable()
    .select(STAFF_SELECT)
    .in('id', staffIds)
    .eq('is_active', true)
    .eq('verification_status', 'verified')
    .limit(12)

  if (filters.department) {
    query = query.eq('department_id', filters.department)
  }

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return data ?? []
}

async function searchDepartments(like: string, boosts: string[]): Promise<SearchResult[]> {
  const { data, error } = await departmentTable()
    .select(DEPARTMENT_SELECT)
    .eq('verification_status', 'verified')
    .or(`name.ilike.${like},short_name.ilike.${like},description.ilike.${like},overview.ilike.${like},location.ilike.${like}`)
    .limit(12)

  if (error) throw new Error(error.message)

  return (data ?? []).map((row: unknown) => {
    const department = normalizeDepartment(row as Record<string, unknown>)
    return {
      type: 'department' as const,
      score: scoreDepartment(department, boosts),
      item: department,
    }
  })
}

async function searchServices(like: string, boosts: string[]): Promise<SearchResult[]> {
  const { data, error } = await serviceTable()
    .select('*, department:departments(*, data_source:data_sources(*), import_batch:import_batches(id,label,completed_at,status)), data_source:data_sources(*), import_batch:import_batches(id,label,completed_at,status)')
    .eq('verification_status', 'verified')
    .or(`name.ilike.${like},description.ilike.${like}`)
    .limit(12)

  if (error) throw new Error(error.message)

  return (data ?? []).map((row: unknown) => {
    const service = row as unknown as Service
    const tagMatch = service.tags?.some(tag => boosts.includes(tag)) ?? false
    return {
      type: 'service' as const,
      score: tagMatch ? 0.9 : 0.72,
      item: service,
    }
  })
}

function scoreStaff(staff: Staff, boosts: string[]) {
  const tagSlugs = staff.tags?.map(tag => tag.slug) ?? []
  const title = staff.title.toLowerCase()
  const boosted = boosts.some(slug => tagSlugs.includes(slug) || title.includes(slug.replaceAll('-', ' ')))
  return (staff.is_featured ? 0.84 : 0.76) + (boosted ? 0.14 : 0)
}

function scoreDepartment(department: Department, boosts: string[]) {
  const boosted = boosts.some(slug => department.slug.includes(slug))
  return (department.is_featured ? 0.82 : 0.72) + (boosted ? 0.15 : 0)
}

function getKeywordBoosts(query: string): string[] {
  const boosts: string[] = []
  for (const [keyword, slugs] of Object.entries(KEYWORD_ROUTES)) {
    if (query.includes(keyword)) {
      boosts.push(...slugs)
    }
  }
  return [...new Set(boosts)]
}

export const POPULAR_SEARCHES = [
  'financial aid',
  'change major',
  'parking permit',
  'FAFSA',
  'scholarships',
  'CIS advisor',
  'cybersecurity',
  'housing',
  'graduation',
  'transcripts',
  'IT help',
  'tuition',
]

export function getSuggestions(query: string): string[] {
  if (!query.trim()) return POPULAR_SEARCHES.slice(0, 6)
  const q = query.toLowerCase()
  return POPULAR_SEARCHES.filter(s => s.toLowerCase().includes(q)).slice(0, 5)
}
