export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

type VerificationStatus = 'verified' | 'needs_review' | 'archived'
type SourceType = 'official_directory' | 'department_page' | 'manual_admin' | 'imported_file'

export interface Database {
  public: {
    Tables: {
      data_sources: {
        Row: {
          id: string
          name: string
          source_url: string
          source_type: SourceType
          is_active: boolean
          created_at: string
        }
        Insert: Partial<Database['public']['Tables']['data_sources']['Row']> & {
          name: string
          source_url: string
          source_type: SourceType
        }
        Update: Partial<Database['public']['Tables']['data_sources']['Insert']>
      }
      import_batches: {
        Row: {
          id: string
          source_id: string
          label: string
          started_at: string
          completed_at: string | null
          status: 'running' | 'completed' | 'failed'
          records_found: number
          records_imported: number
          records_flagged: number
          error_message: string | null
          metadata: Json
        }
        Insert: Partial<Database['public']['Tables']['import_batches']['Row']> & {
          source_id: string
          label: string
        }
        Update: Partial<Database['public']['Tables']['import_batches']['Insert']>
      }
      departments: {
        Row: {
          id: string
          name: string
          slug: string
          short_name: string | null
          description: string
          overview: string | null
          location: string
          phone: string | null
          email: string | null
          website_url: string | null
          image_url: string | null
          color: string | null
          icon: string | null
          is_featured: boolean
          sort_order: number
          source_id: string | null
          source_url: string | null
          import_batch_id: string | null
          last_verified_at: string | null
          confidence_score: number
          verification_status: VerificationStatus
          created_at: string
          updated_at: string
        }
        Insert: Partial<Database['public']['Tables']['departments']['Row']> & {
          name: string
          slug: string
        }
        Update: Partial<Database['public']['Tables']['departments']['Insert']>
      }
      staff: {
        Row: {
          id: string
          first_name: string
          last_name: string
          full_name: string
          title: string
          department_id: string | null
          email: string | null
          phone: string | null
          office_location: string | null
          office_hours: string | null
          bio: string | null
          image_url: string | null
          is_featured: boolean
          is_active: boolean
          sort_order: number
          source_id: string | null
          source_url: string | null
          import_batch_id: string | null
          external_key: string | null
          last_verified_at: string | null
          confidence_score: number
          verification_status: VerificationStatus
          created_at: string
          updated_at: string
        }
        Insert: Partial<Omit<Database['public']['Tables']['staff']['Row'], 'full_name'>> & {
          first_name: string
          last_name: string
          title: string
        }
        Update: Partial<Database['public']['Tables']['staff']['Insert']>
      }
      tags: {
        Row: {
          id: string
          name: string
          slug: string
          category: string
          description: string | null
          color: string | null
          icon: string | null
          created_at: string
        }
        Insert: Partial<Database['public']['Tables']['tags']['Row']> & {
          name: string
          slug: string
        }
        Update: Partial<Database['public']['Tables']['tags']['Insert']>
      }
      staff_tags: {
        Row: {
          staff_id: string
          tag_id: string
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['staff_tags']['Row'], 'created_at'>
        Update: Partial<Database['public']['Tables']['staff_tags']['Insert']>
      }
      services: {
        Row: {
          id: string
          name: string
          description: string
          department_id: string | null
          tags: string[] | null
          source_id: string | null
          source_url: string | null
          import_batch_id: string | null
          last_verified_at: string | null
          confidence_score: number
          verification_status: VerificationStatus
          created_at: string
        }
        Insert: Partial<Database['public']['Tables']['services']['Row']> & {
          name: string
          description: string
        }
        Update: Partial<Database['public']['Tables']['services']['Insert']>
      }
      admin_roles: {
        Row: {
          id: string
          user_id: string
          role: 'admin' | 'super_admin'
          display_name: string | null
          created_at: string
        }
        Insert: Partial<Database['public']['Tables']['admin_roles']['Row']> & {
          user_id: string
        }
        Update: Partial<Database['public']['Tables']['admin_roles']['Insert']>
      }
      search_logs: {
        Row: {
          id: string
          query: string
          results_count: number
          ip_hash: string | null
          created_at: string
        }
        Insert: Partial<Database['public']['Tables']['search_logs']['Row']> & {
          query: string
        }
        Update: Partial<Database['public']['Tables']['search_logs']['Insert']>
      }
    }
    Views: Record<string, never>
    Functions: {
      search_directory: {
        Args: {
          search_query: string
          result_limit?: number
        }
        Returns: {
          result_type: string
          result_id: string
          name: string
          subtitle: string
          rank: number
        }[]
      }
    }
    Enums: Record<string, never>
  }
}
