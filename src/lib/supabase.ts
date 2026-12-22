import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const DEFAULT_SUPABASE_URL = 'https://cddydlpjlwkvqmeaegzd.supabase.co'
const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_9FhghUAk05BU22LEHhHoeA_WqlnMCws'

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined) || DEFAULT_SUPABASE_URL
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) || DEFAULT_SUPABASE_ANON_KEY

export const supabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

export const supabase: SupabaseClient = createClient(
  supabaseUrl,
  supabaseAnonKey,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  },
)

export type DbProject = {
  id: string
  user_id: string
  title: string
  aspect_ratio: '16:9' | '9:16' | '1:1'
  thumbnail_url: string | null
  created_at: string
  updated_at: string
}

export type DbComposition = {
  id: string
  project_id: string
  user_id: string
  draft_json: unknown
  updated_at: string
}

export type DbAsset = {
  id: string
  user_id: string
  project_id: string | null
  name: string
  type: 'video' | 'audio' | 'image'
  url: string
  storage_path: string
  duration: number | null
  size: number | null
  created_at: string
}
