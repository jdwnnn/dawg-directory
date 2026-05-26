import type { Department, Staff, Tag } from '../types'

type StaffTagJoin = {
  tag?: Tag | null
}

type ImportBatchJoin = {
  id: string
  label: string
  completed_at?: string | null
  status: 'running' | 'completed' | 'failed'
} | null

type SourceJoin = {
  name?: string | null
  source_url?: string | null
  source_type?: Department['source_type']
} | null

export function confidenceLevel(score?: number | null) {
  if (score == null) return undefined
  if (score >= 0.9) return 'high'
  if (score >= 0.7) return 'medium'
  return 'low'
}

export function normalizeStaff(row: Record<string, unknown>): Staff {
  const source = row.data_source as SourceJoin
  const importBatch = row.import_batch as ImportBatchJoin
  const staffTags = (row.tags as StaffTagJoin[] | undefined) ?? []

  return {
    ...(row as unknown as Staff),
    tags: staffTags.map(item => item.tag).filter(Boolean) as Tag[],
    source_name: source?.name ?? undefined,
    source_url: (row.source_url as string | null) ?? source?.source_url ?? undefined,
    source_type: source?.source_type,
    last_verified_at: (row.last_verified_at as string | null) ?? undefined,
    confidence_score: (row.confidence_score as number | null) ?? undefined,
    confidence_level: confidenceLevel(row.confidence_score as number | null),
    verification_status: (row.verification_status as Staff['verification_status']) ?? undefined,
    import_batch: importBatch
      ? {
          id: importBatch.id,
          label: importBatch.label,
          completed_at: importBatch.completed_at ?? undefined,
          status: importBatch.status,
        }
      : undefined,
  }
}

export function normalizeDepartment(row: Record<string, unknown>): Department {
  const source = row.data_source as SourceJoin
  const importBatch = row.import_batch as ImportBatchJoin
  const staff = ((row.staff as Record<string, unknown>[] | undefined) ?? []).map(normalizeStaff)

  return {
    ...(row as unknown as Department),
    staff,
    source_name: source?.name ?? undefined,
    source_url: (row.source_url as string | null) ?? source?.source_url ?? undefined,
    source_type: source?.source_type,
    last_verified_at: (row.last_verified_at as string | null) ?? undefined,
    confidence_score: (row.confidence_score as number | null) ?? undefined,
    confidence_level: confidenceLevel(row.confidence_score as number | null),
    verification_status: (row.verification_status as Department['verification_status']) ?? undefined,
    import_batch: importBatch
      ? {
          id: importBatch.id,
          label: importBatch.label,
          completed_at: importBatch.completed_at ?? undefined,
          status: importBatch.status,
        }
      : undefined,
  }
}
