export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: '17.2'
  }
  public: {
    Tables: {
      answer_reports: {
        Row: {
          created_at: string
          id: string
          prompt_id: string
          text: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          prompt_id: string
          text: string
        }
        Update: {
          created_at?: string
          id?: string
          prompt_id?: string
          text?: string
        }
        Relationships: [
          {
            foreignKeyName: 'answer_reports_prompt_id_fkey'
            columns: ['prompt_id']
            isOneToOne: false
            referencedRelation: 'prompts'
            referencedColumns: ['id']
          },
        ]
      }
      answers: {
        Row: {
          aliases: string[]
          created_at: string
          id: string
          prompt_id: string
          source: string
          text: string
          tier: number
        }
        ComputedFields: never
        Insert: {
          aliases?: string[]
          created_at?: string
          id?: string
          prompt_id: string
          source?: string
          text: string
          tier: number
        }
        Update: {
          aliases?: string[]
          created_at?: string
          id?: string
          prompt_id?: string
          source?: string
          text?: string
          tier?: number
        }
        Relationships: [
          {
            foreignKeyName: 'answers_prompt_id_fkey'
            columns: ['prompt_id']
            isOneToOne: false
            referencedRelation: 'prompts'
            referencedColumns: ['id']
          },
        ]
      }
      days: {
        Row: {
          created_at: string
          date: string
          day_number: number | null
          id: string
          mode: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date: string
          day_number?: number | null
          id?: string
          mode: string
          status?: string
        }
        Update: {
          created_at?: string
          date?: string
          day_number?: number | null
          id?: string
          mode?: string
          status?: string
        }
        Relationships: []
      }
      guesses: {
        Row: {
          created_at: string
          id: string
          matched_answer_id: string | null
          play_id: string
          points: number
          prompt_id: string
          prompt_started_at: string
          time_taken_ms: number | null
          typed_text: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          matched_answer_id?: string | null
          play_id: string
          points?: number
          prompt_id: string
          prompt_started_at: string
          time_taken_ms?: number | null
          typed_text?: string
        }
        Update: {
          created_at?: string
          id?: string
          matched_answer_id?: string | null
          play_id?: string
          points?: number
          prompt_id?: string
          prompt_started_at?: string
          time_taken_ms?: number | null
          typed_text?: string
        }
        Relationships: [
          {
            foreignKeyName: 'guesses_matched_answer_id_fkey'
            columns: ['matched_answer_id']
            isOneToOne: false
            referencedRelation: 'answers'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'guesses_play_id_fkey'
            columns: ['play_id']
            isOneToOne: false
            referencedRelation: 'plays'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'guesses_prompt_id_fkey'
            columns: ['prompt_id']
            isOneToOne: false
            referencedRelation: 'prompts'
            referencedColumns: ['id']
          },
        ]
      }
      plays: {
        Row: {
          day_id: string
          finished_at: string | null
          id: string
          player_id: string
          started_at: string
          total_score: number
        }
        ComputedFields: never
        Insert: {
          day_id: string
          finished_at?: string | null
          id?: string
          player_id: string
          started_at?: string
          total_score?: number
        }
        Update: {
          day_id?: string
          finished_at?: string | null
          id?: string
          player_id?: string
          started_at?: string
          total_score?: number
        }
        Relationships: [
          {
            foreignKeyName: 'plays_day_id_fkey'
            columns: ['day_id']
            isOneToOne: false
            referencedRelation: 'days'
            referencedColumns: ['id']
          },
        ]
      }
      prompt_bank: {
        Row: {
          created_at: string
          id: string
          mode: string
          text: string
          used: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          mode: string
          text: string
          used?: boolean
        }
        Update: {
          created_at?: string
          id?: string
          mode?: string
          text?: string
          used?: boolean
        }
        Relationships: []
      }
      prompts: {
        Row: {
          day_id: string
          id: string
          position: number
          text: string
        }
        ComputedFields: never
        Insert: {
          day_id: string
          id?: string
          position: number
          text: string
        }
        Update: {
          day_id?: string
          id?: string
          position?: number
          text?: string
        }
        Relationships: [
          {
            foreignKeyName: 'prompts_day_id_fkey'
            columns: ['day_id']
            isOneToOne: false
            referencedRelation: 'days'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>
type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>]

export type Tables<T extends keyof DefaultSchema['Tables']> =
  DefaultSchema['Tables'][T]['Row']
