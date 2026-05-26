export type VerificationStatus = 'verified' | 'needs_review' | 'archived'
export type ConfidenceLevel = 'high' | 'medium' | 'low'

export interface DataSource {
  id: string
  name: string
  source_url: string
  source_type: 'official_directory' | 'department_page' | 'manual_admin' | 'imported_file'
  is_active: boolean
  created_at: string
}

export interface ImportBatch {
  id: string
  source_id: string
  label: string
  started_at: string
  completed_at?: string
  status: 'running' | 'completed' | 'failed'
  records_found: number
  records_imported: number
  records_flagged: number
  error_message?: string
}

export interface SourceMetadata {
  source_url?: string
  source_name?: string
  source_type?: DataSource['source_type']
  last_verified_at?: string
  confidence_score?: number
  confidence_level?: ConfidenceLevel
  verification_status?: VerificationStatus
  import_batch?: Pick<ImportBatch, 'id' | 'label' | 'completed_at' | 'status'>
}

export interface Department extends SourceMetadata {
  id: string
  name: string
  slug: string
  short_name?: string
  description: string
  overview?: string
  location: string
  phone?: string
  email?: string
  website_url?: string
  image_url?: string
  color?: string
  icon?: string
  is_featured: boolean
  sort_order: number
  created_at: string
  updated_at: string
  staff?: Staff[]
  services?: Service[]
  primary_contact?: Staff
}

export interface Staff extends SourceMetadata {
  id: string
  first_name: string
  last_name: string
  full_name: string
  title: string
  department_id: string
  email?: string
  phone?: string
  office_location?: string
  office_hours?: string
  bio?: string
  image_url?: string
  is_featured: boolean
  is_active: boolean
  sort_order: number
  created_at: string
  updated_at: string
  department?: Department
  tags?: Tag[]
}

export interface Tag {
  id: string
  name: string
  slug: string
  category: TagCategory
  description?: string
  color?: string
  icon?: string
  created_at: string
}

export type TagCategory =
  | 'advising'
  | 'financial'
  | 'housing'
  | 'registration'
  | 'it'
  | 'athletics'
  | 'graduate'
  | 'international'
  | 'career'
  | 'health'
  | 'parking'
  | 'library'
  | 'research'
  | 'general'

export interface Service extends SourceMetadata {
  id: string
  name: string
  description: string
  department_id: string
  department?: Department
  tags?: string[]
  created_at: string
}

export interface SearchLog {
  id: string
  query: string
  results_count: number
  ip_hash?: string
  created_at: string
}

export interface SearchResult {
  type: 'staff' | 'department' | 'service'
  score: number
  item: Staff | Department | Service
}

export interface SearchFilters {
  type?: ('staff' | 'department' | 'service')[]
  department?: string
  tags?: string[]
  featured?: boolean
}

export interface SearchState {
  query: string
  results: SearchResult[]
  isLoading: boolean
  error: string | null
  filters: SearchFilters
}

export type AdminRole = 'admin' | 'super_admin'

export interface AdminUser {
  id: string
  user_id: string
  role: AdminRole
  display_name?: string
  email: string
  created_at: string
}

export interface NavItem {
  label: string
  href: string
  icon?: string
}

export interface ToastMessage {
  id: string
  type: 'success' | 'error' | 'info' | 'warning'
  title: string
  message?: string
}

export interface ApiResponse<T> {
  data: T | null
  error: string | null
  count?: number
}

export interface PaginatedResponse<T> {
  data: T[]
  count: number
  page: number
  per_page: number
  total_pages: number
}

export interface StaffFormData {
  first_name: string
  last_name: string
  title: string
  department_id: string
  email: string
  phone: string
  office_location: string
  office_hours: string
  bio: string
  is_featured: boolean
  is_active: boolean
  tag_ids: string[]
}

export interface DepartmentFormData {
  name: string
  slug: string
  short_name: string
  description: string
  overview: string
  location: string
  phone: string
  email: string
  website_url: string
  is_featured: boolean
}
