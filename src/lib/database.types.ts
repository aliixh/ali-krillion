export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2"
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
            foreignKeyName: "answer_reports_prompt_id_fkey"
            columns: ["prompt_id"]
            isOneToOne: false
            referencedRelation: "prompts"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_answer_removals: {
        Row: {
          id: string
          prompt_id: string
          removed_at: string
          text: string
          tier: number | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          prompt_id: string
          removed_at?: string
          text: string
          tier?: number | null
        }
        Update: {
          id?: string
          prompt_id?: string
          removed_at?: string
          text?: string
          tier?: number | null
        }
        Relationships: []
      }
      answers: {
        Row: {
          admin_edited_at: string | null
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
          admin_edited_at?: string | null
          aliases?: string[]
          created_at?: string
          id?: string
          prompt_id: string
          source?: string
          text: string
          tier: number
        }
        Update: {
          admin_edited_at?: string | null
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
            foreignKeyName: "answers_prompt_id_fkey"
            columns: ["prompt_id"]
            isOneToOne: false
            referencedRelation: "prompts"
            referencedColumns: ["id"]
          },
        ]
      }
      bts_albums: {
        Row: {
          album_type: string
          description: string | null
          era_name: string | null
          hangul_title: string | null
          id: number
          label: string | null
          language: string | null
          release_date: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          album_type: string
          description?: string | null
          era_name?: string | null
          hangul_title?: string | null
          id?: number
          label?: string | null
          language?: string | null
          release_date?: string | null
          title: string
        }
        Update: {
          album_type?: string
          description?: string | null
          era_name?: string | null
          hangul_title?: string | null
          id?: number
          label?: string | null
          language?: string | null
          release_date?: string | null
          title?: string
        }
        Relationships: []
      }
      bts_awards: {
        Row: {
          award_name: string
          category: string | null
          ceremony: string
          id: number
          member_id: number | null
          notes: string | null
          won: boolean | null
          year: number
        }
        ComputedFields: never
        Insert: {
          award_name: string
          category?: string | null
          ceremony: string
          id?: number
          member_id?: number | null
          notes?: string | null
          won?: boolean | null
          year: number
        }
        Update: {
          award_name?: string
          category?: string | null
          ceremony?: string
          id?: number
          member_id?: number | null
          notes?: string | null
          won?: boolean | null
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "bts_awards_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "bts_members"
            referencedColumns: ["id"]
          },
        ]
      }
      bts_brand_deals: {
        Row: {
          brand: string
          category: string | null
          end_year: number | null
          id: number
          member_id: number | null
          notes: string | null
          region: string | null
          start_year: number | null
        }
        ComputedFields: never
        Insert: {
          brand: string
          category?: string | null
          end_year?: number | null
          id?: number
          member_id?: number | null
          notes?: string | null
          region?: string | null
          start_year?: number | null
        }
        Update: {
          brand?: string
          category?: string | null
          end_year?: number | null
          id?: number
          member_id?: number | null
          notes?: string | null
          region?: string | null
          start_year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "bts_brand_deals_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "bts_members"
            referencedColumns: ["id"]
          },
        ]
      }
      bts_collaborators: {
        Row: {
          collaboration_title: string | null
          connected_members: string[] | null
          id: number
          name: string
          notes: string | null
          relationship: string | null
          year: number | null
        }
        ComputedFields: never
        Insert: {
          collaboration_title?: string | null
          connected_members?: string[] | null
          id?: number
          name: string
          notes?: string | null
          relationship?: string | null
          year?: number | null
        }
        Update: {
          collaboration_title?: string | null
          connected_members?: string[] | null
          id?: number
          name?: string
          notes?: string | null
          relationship?: string | null
          year?: number | null
        }
        Relationships: []
      }
      bts_documentaries: {
        Row: {
          description: string | null
          id: number
          platform: string | null
          release_type: string | null
          release_year: number | null
          title: string
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          id?: number
          platform?: string | null
          release_type?: string | null
          release_year?: number | null
          title: string
        }
        Update: {
          description?: string | null
          id?: number
          platform?: string | null
          release_type?: string | null
          release_year?: number | null
          title?: string
        }
        Relationships: []
      }
      bts_festas: {
        Row: {
          description: string | null
          id: number
          members_involved: string[] | null
          release_date: string | null
          release_title: string
          release_type: string | null
          year: number
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          id?: number
          members_involved?: string[] | null
          release_date?: string | null
          release_title: string
          release_type?: string | null
          year: number
        }
        Update: {
          description?: string | null
          id?: number
          members_involved?: string[] | null
          release_date?: string | null
          release_title?: string
          release_type?: string | null
          year?: number
        }
        Relationships: []
      }
      bts_hair_colors: {
        Row: {
          color: string
          era: string
          id: number
          member_id: number
          notes: string | null
          year: number | null
        }
        ComputedFields: never
        Insert: {
          color: string
          era: string
          id?: number
          member_id: number
          notes?: string | null
          year?: number | null
        }
        Update: {
          color?: string
          era?: string
          id?: number
          member_id?: number
          notes?: string | null
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "bts_hair_colors_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "bts_members"
            referencedColumns: ["id"]
          },
        ]
      }
      bts_members: {
        Row: {
          birthday: string | null
          birthplace: string | null
          blood_type: string | null
          enlistment_branch: string | null
          hangul_name: string | null
          height_cm: number | null
          id: number
          mbti: string | null
          military_end: string | null
          military_start: string | null
          nicknames: string[]
          notes: string | null
          position: string[] | null
          real_name: string
          stage_name: string
          sub_unit: string | null
        }
        ComputedFields: never
        Insert: {
          birthday?: string | null
          birthplace?: string | null
          blood_type?: string | null
          enlistment_branch?: string | null
          hangul_name?: string | null
          height_cm?: number | null
          id?: number
          mbti?: string | null
          military_end?: string | null
          military_start?: string | null
          nicknames?: string[]
          notes?: string | null
          position?: string[] | null
          real_name: string
          stage_name: string
          sub_unit?: string | null
        }
        Update: {
          birthday?: string | null
          birthplace?: string | null
          blood_type?: string | null
          enlistment_branch?: string | null
          hangul_name?: string | null
          height_cm?: number | null
          id?: number
          mbti?: string | null
          military_end?: string | null
          military_start?: string | null
          nicknames?: string[]
          notes?: string | null
          position?: string[] | null
          real_name?: string
          stage_name?: string
          sub_unit?: string | null
        }
        Relationships: []
      }
      bts_memes: {
        Row: {
          description: string
          id: number
          members_involved: string[] | null
          name: string
          origin: string | null
          tags: string[] | null
          year: number | null
        }
        ComputedFields: never
        Insert: {
          description: string
          id?: number
          members_involved?: string[] | null
          name: string
          origin?: string | null
          tags?: string[] | null
          year?: number | null
        }
        Update: {
          description?: string
          id?: number
          members_involved?: string[] | null
          name?: string
          origin?: string | null
          tags?: string[] | null
          year?: number | null
        }
        Relationships: []
      }
      bts_mvs: {
        Row: {
          director: string | null
          filming_location: string | null
          id: number
          mv_type: string
          notes: string | null
          production_company: string | null
          release_date: string | null
          song_id: number
          youtube_views_m: number | null
        }
        ComputedFields: never
        Insert: {
          director?: string | null
          filming_location?: string | null
          id?: number
          mv_type?: string
          notes?: string | null
          production_company?: string | null
          release_date?: string | null
          song_id: number
          youtube_views_m?: number | null
        }
        Update: {
          director?: string | null
          filming_location?: string | null
          id?: number
          mv_type?: string
          notes?: string | null
          production_company?: string | null
          release_date?: string | null
          song_id?: number
          youtube_views_m?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "bts_mvs_song_id_fkey"
            columns: ["song_id"]
            isOneToOne: false
            referencedRelation: "bts_songs"
            referencedColumns: ["id"]
          },
        ]
      }
      bts_run_bts: {
        Row: {
          air_date: string | null
          description: string | null
          episode: number
          game_name: string | null
          id: number
          tags: string[] | null
          team_names: string[] | null
          title: string | null
          winning_team: string | null
        }
        ComputedFields: never
        Insert: {
          air_date?: string | null
          description?: string | null
          episode: number
          game_name?: string | null
          id?: number
          tags?: string[] | null
          team_names?: string[] | null
          title?: string | null
          winning_team?: string | null
        }
        Update: {
          air_date?: string | null
          description?: string | null
          episode?: number
          game_name?: string | null
          id?: number
          tags?: string[] | null
          team_names?: string[] | null
          title?: string | null
          winning_team?: string | null
        }
        Relationships: []
      }
      bts_solo_discography: {
        Row: {
          featuring: string | null
          hangul_title: string | null
          id: number
          member_id: number
          notes: string | null
          release_date: string | null
          release_type: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          featuring?: string | null
          hangul_title?: string | null
          id?: number
          member_id: number
          notes?: string | null
          release_date?: string | null
          release_type?: string | null
          title: string
        }
        Update: {
          featuring?: string | null
          hangul_title?: string | null
          id?: number
          member_id?: number
          notes?: string | null
          release_date?: string | null
          release_type?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "bts_solo_discography_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "bts_members"
            referencedColumns: ["id"]
          },
        ]
      }
      bts_song_credits: {
        Row: {
          id: number
          person_name: string
          role: string
          song_id: number
        }
        ComputedFields: never
        Insert: {
          id?: number
          person_name: string
          role: string
          song_id: number
        }
        Update: {
          id?: number
          person_name?: string
          role?: string
          song_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "bts_song_credits_song_id_fkey"
            columns: ["song_id"]
            isOneToOne: false
            referencedRelation: "bts_songs"
            referencedColumns: ["id"]
          },
        ]
      }
      bts_songs: {
        Row: {
          album_id: number | null
          duration_sec: number | null
          featuring: string | null
          hangul_title: string | null
          has_mv: boolean
          id: number
          is_title_track: boolean
          language: string | null
          notes: string | null
          performed_by: string[] | null
          produced_by: string[] | null
          release_date: string | null
          song_type: string | null
          title: string
          track_number: number | null
          written_by: string[] | null
        }
        ComputedFields: never
        Insert: {
          album_id?: number | null
          duration_sec?: number | null
          featuring?: string | null
          hangul_title?: string | null
          has_mv?: boolean
          id?: number
          is_title_track?: boolean
          language?: string | null
          notes?: string | null
          performed_by?: string[] | null
          produced_by?: string[] | null
          release_date?: string | null
          song_type?: string | null
          title: string
          track_number?: number | null
          written_by?: string[] | null
        }
        Update: {
          album_id?: number | null
          duration_sec?: number | null
          featuring?: string | null
          hangul_title?: string | null
          has_mv?: boolean
          id?: number
          is_title_track?: boolean
          language?: string | null
          notes?: string | null
          performed_by?: string[] | null
          produced_by?: string[] | null
          release_date?: string | null
          song_type?: string | null
          title?: string
          track_number?: number | null
          written_by?: string[] | null
        }
        Relationships: [
          {
            foreignKeyName: "bts_songs_album_id_fkey"
            columns: ["album_id"]
            isOneToOne: false
            referencedRelation: "bts_albums"
            referencedColumns: ["id"]
          },
        ]
      }
      bts_surprise_songs: {
        Row: {
          city: string | null
          id: number
          notes: string | null
          performed_by: string | null
          show_date: string
          song_title: string
          tour_id: number | null
          tour_name: string | null
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          id?: number
          notes?: string | null
          performed_by?: string | null
          show_date: string
          song_title: string
          tour_id?: number | null
          tour_name?: string | null
        }
        Update: {
          city?: string | null
          id?: number
          notes?: string | null
          performed_by?: string | null
          show_date?: string
          song_title?: string
          tour_id?: number | null
          tour_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bts_surprise_songs_tour_id_fkey"
            columns: ["tour_id"]
            isOneToOne: false
            referencedRelation: "bts_tours"
            referencedColumns: ["id"]
          },
        ]
      }
      bts_tour_setlists: {
        Row: {
          id: number
          is_surprise: boolean | null
          notes: string | null
          performed_by: string | null
          position: number | null
          song_title: string
          tour_id: number
        }
        ComputedFields: never
        Insert: {
          id?: number
          is_surprise?: boolean | null
          notes?: string | null
          performed_by?: string | null
          position?: number | null
          song_title: string
          tour_id: number
        }
        Update: {
          id?: number
          is_surprise?: boolean | null
          notes?: string | null
          performed_by?: string | null
          position?: number | null
          song_title?: string
          tour_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "bts_tour_setlists_tour_id_fkey"
            columns: ["tour_id"]
            isOneToOne: false
            referencedRelation: "bts_tours"
            referencedColumns: ["id"]
          },
        ]
      }
      bts_tour_stops: {
        Row: {
          city: string
          country: string
          id: number
          leg: string | null
          notes: string | null
          show_date: string | null
          tour_id: number
          venue: string | null
        }
        ComputedFields: never
        Insert: {
          city: string
          country: string
          id?: number
          leg?: string | null
          notes?: string | null
          show_date?: string | null
          tour_id: number
          venue?: string | null
        }
        Update: {
          city?: string
          country?: string
          id?: number
          leg?: string | null
          notes?: string | null
          show_date?: string | null
          tour_id?: number
          venue?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bts_tour_stops_tour_id_fkey"
            columns: ["tour_id"]
            isOneToOne: false
            referencedRelation: "bts_tours"
            referencedColumns: ["id"]
          },
        ]
      }
      bts_tours: {
        Row: {
          end_date: string | null
          id: number
          name: string
          notes: string | null
          short_name: string | null
          start_date: string | null
          total_shows: number | null
        }
        ComputedFields: never
        Insert: {
          end_date?: string | null
          id?: number
          name: string
          notes?: string | null
          short_name?: string | null
          start_date?: string | null
          total_shows?: number | null
        }
        Update: {
          end_date?: string | null
          id?: number
          name?: string
          notes?: string | null
          short_name?: string | null
          start_date?: string | null
          total_shows?: number | null
        }
        Relationships: []
      }
      bts_travel_show_locations: {
        Row: {
          country: string | null
          description: string | null
          episode: number | null
          id: number
          location: string
          show_id: number
        }
        ComputedFields: never
        Insert: {
          country?: string | null
          description?: string | null
          episode?: number | null
          id?: number
          location: string
          show_id: number
        }
        Update: {
          country?: string | null
          description?: string | null
          episode?: number | null
          id?: number
          location?: string
          show_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "bts_travel_show_locations_show_id_fkey"
            columns: ["show_id"]
            isOneToOne: false
            referencedRelation: "bts_travel_shows"
            referencedColumns: ["id"]
          },
        ]
      }
      bts_travel_shows: {
        Row: {
          episode_count: number | null
          id: number
          notes: string | null
          platform: string | null
          season: number | null
          series: string | null
          show_name: string
          year: number | null
        }
        ComputedFields: never
        Insert: {
          episode_count?: number | null
          id?: number
          notes?: string | null
          platform?: string | null
          season?: number | null
          series?: string | null
          show_name: string
          year?: number | null
        }
        Update: {
          episode_count?: number | null
          id?: number
          notes?: string | null
          platform?: string | null
          season?: number | null
          series?: string | null
          show_name?: string
          year?: number | null
        }
        Relationships: []
      }
      bts_variety: {
        Row: {
          air_date: string | null
          episode_number: number | null
          id: number
          location: string | null
          members_featured: string[] | null
          notes: string | null
          season: number | null
          show: string
          title: string | null
        }
        ComputedFields: never
        Insert: {
          air_date?: string | null
          episode_number?: number | null
          id?: number
          location?: string | null
          members_featured?: string[] | null
          notes?: string | null
          season?: number | null
          show: string
          title?: string | null
        }
        Update: {
          air_date?: string | null
          episode_number?: number | null
          id?: number
          location?: string | null
          members_featured?: string[] | null
          notes?: string | null
          season?: number | null
          show?: string
          title?: string | null
        }
        Relationships: []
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
            foreignKeyName: "guesses_matched_answer_id_fkey"
            columns: ["matched_answer_id"]
            isOneToOne: false
            referencedRelation: "answers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guesses_play_id_fkey"
            columns: ["play_id"]
            isOneToOne: false
            referencedRelation: "plays"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guesses_prompt_id_fkey"
            columns: ["prompt_id"]
            isOneToOne: false
            referencedRelation: "prompts"
            referencedColumns: ["id"]
          },
        ]
      }
      leaderboard_entries: {
        Row: {
          created_at: string
          day_id: string
          id: string
          mode: string | null
          nickname: string
          play_date: string | null
          play_id: string
          player_id: string | null
          score: number
        }
        Insert: {
          created_at?: string
          day_id: string
          id?: string
          mode?: string | null
          nickname: string
          play_date?: string | null
          play_id: string
          player_id?: string | null
          score: number
        }
        Update: {
          created_at?: string
          day_id?: string
          id?: string
          mode?: string | null
          nickname?: string
          play_date?: string | null
          play_id?: string
          player_id?: string | null
          score?: number
        }
        Relationships: [
          {
            foreignKeyName: "leaderboard_entries_day_id_fkey"
            columns: ["day_id"]
            isOneToOne: false
            referencedRelation: "days"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leaderboard_entries_play_id_fkey"
            columns: ["play_id"]
            isOneToOne: true
            referencedRelation: "plays"
            referencedColumns: ["id"]
          },
        ]
      }
      kpop_artists: {
        Row: {
          company: string | null
          created_at: string
          current_member_count: number | null
          debut_song: string | null
          debut_year: number | null
          disbanded_year: number | null
          fandom_name: string | null
          gender: string | null
          generation: string | null
          genre: string[] | null
          id: string
          is_active: boolean
          lightstick_name: string | null
          member_count: number | null
          monthly_listeners_spotify: number | null
          name: string
          name_kr: string | null
          notable: string | null
          official_colors: string[] | null
          origin_country: string | null
          subunits: string[] | null
          type: string
        }
        ComputedFields: never
        Insert: {
          company?: string | null
          created_at?: string
          current_member_count?: number | null
          debut_song?: string | null
          debut_year?: number | null
          disbanded_year?: number | null
          fandom_name?: string | null
          gender?: string | null
          generation?: string | null
          genre?: string[] | null
          id?: string
          is_active?: boolean
          lightstick_name?: string | null
          member_count?: number | null
          monthly_listeners_spotify?: number | null
          name: string
          name_kr?: string | null
          notable?: string | null
          official_colors?: string[] | null
          origin_country?: string | null
          subunits?: string[] | null
          type: string
        }
        Update: {
          company?: string | null
          created_at?: string
          current_member_count?: number | null
          debut_song?: string | null
          debut_year?: number | null
          disbanded_year?: number | null
          fandom_name?: string | null
          gender?: string | null
          generation?: string | null
          genre?: string[] | null
          id?: string
          is_active?: boolean
          lightstick_name?: string | null
          member_count?: number | null
          monthly_listeners_spotify?: number | null
          name?: string
          name_kr?: string | null
          notable?: string | null
          official_colors?: string[] | null
          origin_country?: string | null
          subunits?: string[] | null
          type?: string
        }
        Relationships: []
      }
      kpop_awards: {
        Row: {
          artist_id: string
          category: string | null
          ceremony: string
          country: string | null
          id: string
          notes: string | null
          year: number | null
        }
        ComputedFields: never
        Insert: {
          artist_id: string
          category?: string | null
          ceremony: string
          country?: string | null
          id?: string
          notes?: string | null
          year?: number | null
        }
        Update: {
          artist_id?: string
          category?: string | null
          ceremony?: string
          country?: string | null
          id?: string
          notes?: string | null
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "kpop_awards_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "kpop_artists"
            referencedColumns: ["id"]
          },
        ]
      }
      kpop_members: {
        Row: {
          artist_id: string
          birth_year: number | null
          created_at: string
          ethnicity: string | null
          full_name: string | null
          full_name_kr: string | null
          id: string
          is_current: boolean
          joined_year: number | null
          left_year: number | null
          nationality: string | null
          notes: string | null
          role: string[] | null
          stage_name: string
        }
        ComputedFields: never
        Insert: {
          artist_id: string
          birth_year?: number | null
          created_at?: string
          ethnicity?: string | null
          full_name?: string | null
          full_name_kr?: string | null
          id?: string
          is_current?: boolean
          joined_year?: number | null
          left_year?: number | null
          nationality?: string | null
          notes?: string | null
          role?: string[] | null
          stage_name: string
        }
        Update: {
          artist_id?: string
          birth_year?: number | null
          created_at?: string
          ethnicity?: string | null
          full_name?: string | null
          full_name_kr?: string | null
          id?: string
          is_current?: boolean
          joined_year?: number | null
          left_year?: number | null
          nationality?: string | null
          notes?: string | null
          role?: string[] | null
          stage_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "kpop_members_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "kpop_artists"
            referencedColumns: ["id"]
          },
        ]
      }
      kpop_songs: {
        Row: {
          album: string | null
          artist_id: string
          charted_hot100: boolean
          created_at: string
          featuring: string | null
          id: string
          notes: string | null
          release_year: number | null
          song_type: string | null
          title: string
          title_kr: string | null
        }
        ComputedFields: never
        Insert: {
          album?: string | null
          artist_id: string
          charted_hot100?: boolean
          created_at?: string
          featuring?: string | null
          id?: string
          notes?: string | null
          release_year?: number | null
          song_type?: string | null
          title: string
          title_kr?: string | null
        }
        Update: {
          album?: string | null
          artist_id?: string
          charted_hot100?: boolean
          created_at?: string
          featuring?: string | null
          id?: string
          notes?: string | null
          release_year?: number | null
          song_type?: string | null
          title?: string
          title_kr?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "kpop_songs_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "kpop_artists"
            referencedColumns: ["id"]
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
            foreignKeyName: "plays_day_id_fkey"
            columns: ["day_id"]
            isOneToOne: false
            referencedRelation: "days"
            referencedColumns: ["id"]
          },
        ]
      }
      prompt_bank: {
        Row: {
          created_at: string
          id: string
          mode: string
          source: string
          text: string
          used: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          mode: string
          source?: string
          text: string
          used?: boolean
        }
        Update: {
          created_at?: string
          id?: string
          mode?: string
          source?: string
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
            foreignKeyName: "prompts_day_id_fkey"
            columns: ["day_id"]
            isOneToOne: false
            referencedRelation: "days"
            referencedColumns: ["id"]
          },
        ]
      }
      typed_misses: {
        Row: { prompt_id: string; text: string; n: number; last_at: string }
        Insert: { prompt_id: string; text: string; n?: number; last_at?: string }
        Update: { prompt_id?: string; text?: string; n?: number; last_at?: string }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      answer_pick_counts: {
        Args: { p_day_id: string }
        Returns: { answer_id: string; n: number }[]
      }
      bump_typed_miss: {
        Args: { p_prompt_id: string; p_text: string }
        Returns: undefined
      }
      bump_guess_preview: {
        Args: { p_play_id: string; p_prompt_id: string }
        Returns: number
      }
      score_histogram: {
        Args: { p_day_id: string; p_width: number; p_buckets: number }
        Returns: { bucket: number; n: number }[]
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
