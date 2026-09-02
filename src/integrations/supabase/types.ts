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
    PostgrestVersion: "12.2.3 (519615d)"
  }
  public: {
    Tables: {
      admin_audit_log: {
        Row: {
          action: string
          admin_id: string
          created_at: string | null
          details: Json | null
          id: string
          target_id: string | null
          target_type: string | null
        }
        Insert: {
          action: string
          admin_id: string
          created_at?: string | null
          details?: Json | null
          id?: string
          target_id?: string | null
          target_type?: string | null
        }
        Update: {
          action?: string
          admin_id?: string
          created_at?: string | null
          details?: Json | null
          id?: string
          target_id?: string | null
          target_type?: string | null
        }
        Relationships: []
      }
      admin_notifications: {
        Row: {
          action: string
          admin_user_id: string
          created_at: string | null
          details: Json | null
          email_sent: boolean | null
          id: string
          notification_type: string
          target_id: string
          target_type: string
        }
        Insert: {
          action: string
          admin_user_id: string
          created_at?: string | null
          details?: Json | null
          email_sent?: boolean | null
          id?: string
          notification_type: string
          target_id: string
          target_type: string
        }
        Update: {
          action?: string
          admin_user_id?: string
          created_at?: string | null
          details?: Json | null
          email_sent?: boolean | null
          id?: string
          notification_type?: string
          target_id?: string
          target_type?: string
        }
        Relationships: []
      }
      admin_users: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["admin_role"]
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["admin_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["admin_role"]
          user_id?: string
        }
        Relationships: []
      }
      admin_verification_codes: {
        Row: {
          created_at: string
          email: string
          expires_at: string
          id: string
          updated_at: string
          used: boolean
          used_at: string | null
          verification_code: string
        }
        Insert: {
          created_at?: string
          email: string
          expires_at: string
          id?: string
          updated_at?: string
          used?: boolean
          used_at?: string | null
          verification_code: string
        }
        Update: {
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          updated_at?: string
          used?: boolean
          used_at?: string | null
          verification_code?: string
        }
        Relationships: []
      }
      admin_verification_queue: {
        Row: {
          created_at: string | null
          follower_count: number | null
          id: string
          instagram_handle: string | null
          notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["verification_status"] | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          follower_count?: number | null
          id?: string
          instagram_handle?: string | null
          notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["verification_status"] | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          follower_count?: number | null
          id?: string
          instagram_handle?: string | null
          notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["verification_status"] | null
          user_id?: string
        }
        Relationships: []
      }
      ambassador_referrals: {
        Row: {
          activated_at: string | null
          ambassador_id: string
          created_at: string
          id: string
          referred_at: string
          referred_user_id: string
        }
        Insert: {
          activated_at?: string | null
          ambassador_id: string
          created_at?: string
          id?: string
          referred_at?: string
          referred_user_id: string
        }
        Update: {
          activated_at?: string | null
          ambassador_id?: string
          created_at?: string
          id?: string
          referred_at?: string
          referred_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ambassador_referrals_ambassador_id_fkey"
            columns: ["ambassador_id"]
            isOneToOne: false
            referencedRelation: "ambassadors"
            referencedColumns: ["id"]
          },
        ]
      }
      ambassadors: {
        Row: {
          clicks: number
          code: string
          created_at: string
          deactivated_at: string | null
          id: string
          is_active: boolean
          updated_at: string
          user_id: string
        }
        Insert: {
          clicks?: number
          code: string
          created_at?: string
          deactivated_at?: string | null
          id?: string
          is_active?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          clicks?: number
          code?: string
          created_at?: string
          deactivated_at?: string | null
          id?: string
          is_active?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      business_analytics: {
        Row: {
          avg_comments_per_post: number | null
          avg_likes_per_post: number | null
          business_id: string
          created_at: string | null
          followers_gained: number | null
          id: string
          month_year: string
          page_views: number | null
          qr_scans: number | null
          tasks_completed: number | null
          total_comments: number | null
          total_likes: number | null
          total_submissions: number | null
        }
        Insert: {
          avg_comments_per_post?: number | null
          avg_likes_per_post?: number | null
          business_id: string
          created_at?: string | null
          followers_gained?: number | null
          id?: string
          month_year: string
          page_views?: number | null
          qr_scans?: number | null
          tasks_completed?: number | null
          total_comments?: number | null
          total_likes?: number | null
          total_submissions?: number | null
        }
        Update: {
          avg_comments_per_post?: number | null
          avg_likes_per_post?: number | null
          business_id?: string
          created_at?: string | null
          followers_gained?: number | null
          id?: string
          month_year?: string
          page_views?: number | null
          qr_scans?: number | null
          tasks_completed?: number | null
          total_comments?: number | null
          total_likes?: number | null
          total_submissions?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "business_analytics_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_analytics_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      business_requests: {
        Row: {
          business_name: string
          created_at: string
          id: string
          note: string | null
          requested_by: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
        }
        Insert: {
          business_name: string
          created_at?: string
          id?: string
          note?: string | null
          requested_by: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
        }
        Update: {
          business_name?: string
          created_at?: string
          id?: string
          note?: string | null
          requested_by?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
        }
        Relationships: []
      }
      business_staff: {
        Row: {
          activated_at: string | null
          business_id: string
          created_at: string
          email: string
          id: string
          invite_token: string | null
          invited_at: string
          name: string
          status: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          activated_at?: string | null
          business_id: string
          created_at?: string
          email: string
          id?: string
          invite_token?: string | null
          invited_at?: string
          name: string
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          activated_at?: string | null
          business_id?: string
          created_at?: string
          email?: string
          id?: string
          invite_token?: string | null
          invited_at?: string
          name?: string
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "business_staff_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_staff_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      business_suspension_audit: {
        Row: {
          action: string
          admin_user_id: string
          business_email_snapshot: string | null
          business_id: string
          business_name_snapshot: string | null
          created_at: string
          details: Json | null
          id: string
          reason: string | null
        }
        Insert: {
          action: string
          admin_user_id: string
          business_email_snapshot?: string | null
          business_id: string
          business_name_snapshot?: string | null
          created_at?: string
          details?: Json | null
          id?: string
          reason?: string | null
        }
        Update: {
          action?: string
          admin_user_id?: string
          business_email_snapshot?: string | null
          business_id?: string
          business_name_snapshot?: string | null
          created_at?: string
          details?: Json | null
          id?: string
          reason?: string | null
        }
        Relationships: []
      }
      businesses: {
        Row: {
          business_name: string
          created_at: string | null
          description: string | null
          id: string
          industry: Database["public"]["Enums"]["industry_type"]
          is_active: boolean | null
          last_active: string | null
          location: string
          logo_url: string | null
          menu_url: string | null
          qr_code_url: string | null
          social_links: Json | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          business_name: string
          created_at?: string | null
          description?: string | null
          id?: string
          industry: Database["public"]["Enums"]["industry_type"]
          is_active?: boolean | null
          last_active?: string | null
          location: string
          logo_url?: string | null
          menu_url?: string | null
          qr_code_url?: string | null
          social_links?: Json | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          business_name?: string
          created_at?: string | null
          description?: string | null
          id?: string
          industry?: Database["public"]["Enums"]["industry_type"]
          is_active?: boolean | null
          last_active?: string | null
          location?: string
          logo_url?: string | null
          menu_url?: string | null
          qr_code_url?: string | null
          social_links?: Json | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      category_comment_likes: {
        Row: {
          comment_id: string
          created_at: string
          id: string
          user_id: string
        }
        Insert: {
          comment_id: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          comment_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "category_comment_likes_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: false
            referencedRelation: "category_comments"
            referencedColumns: ["id"]
          },
        ]
      }
      category_comments: {
        Row: {
          category: string
          content: string
          created_at: string
          id: string
          parent_comment_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          category: string
          content: string
          created_at?: string
          id?: string
          parent_comment_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string
          content?: string
          created_at?: string
          id?: string
          parent_comment_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "category_comments_parent_comment_id_fkey"
            columns: ["parent_comment_id"]
            isOneToOne: false
            referencedRelation: "category_comments"
            referencedColumns: ["id"]
          },
        ]
      }
      category_ranking_items: {
        Row: {
          created_at: string
          id: string
          place_id: string
          position: number
          ranking_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          place_id: string
          position: number
          ranking_id: string
        }
        Update: {
          created_at?: string
          id?: string
          place_id?: string
          position?: number
          ranking_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "category_ranking_items_place_id_fkey"
            columns: ["place_id"]
            isOneToOne: false
            referencedRelation: "explore_places"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "category_ranking_items_ranking_id_fkey"
            columns: ["ranking_id"]
            isOneToOne: false
            referencedRelation: "category_rankings"
            referencedColumns: ["id"]
          },
        ]
      }
      category_rankings: {
        Row: {
          category: string
          created_at: string
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          category: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      category_requests: {
        Row: {
          category_name: string
          created_at: string
          id: string
          note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
        }
        Insert: {
          category_name: string
          created_at?: string
          id?: string
          note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
        }
        Update: {
          category_name?: string
          created_at?: string
          id?: string
          note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          brand_name: string | null
          created_at: string
          email: string
          id: string
          ip: string | null
          message: string
          name: string | null
          notes: string | null
          status: string
          user_agent: string | null
        }
        Insert: {
          brand_name?: string | null
          created_at?: string
          email: string
          id?: string
          ip?: string | null
          message: string
          name?: string | null
          notes?: string | null
          status?: string
          user_agent?: string | null
        }
        Update: {
          brand_name?: string | null
          created_at?: string
          email?: string
          id?: string
          ip?: string | null
          message?: string
          name?: string | null
          notes?: string | null
          status?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      email_events: {
        Row: {
          created_at: string
          error: string | null
          event_type: string
          id: string
          influencer_id: string
          payload: Json | null
          recipient_email: string
          sent_at: string | null
          status: string
          task_id: string | null
        }
        Insert: {
          created_at?: string
          error?: string | null
          event_type: string
          id?: string
          influencer_id: string
          payload?: Json | null
          recipient_email: string
          sent_at?: string | null
          status?: string
          task_id?: string | null
        }
        Update: {
          created_at?: string
          error?: string | null
          event_type?: string
          id?: string
          influencer_id?: string
          payload?: Json | null
          recipient_email?: string
          sent_at?: string | null
          status?: string
          task_id?: string | null
        }
        Relationships: []
      }
      explore_events: {
        Row: {
          city: string
          created_at: string
          description: string | null
          event_date: string
          external_url: string | null
          id: string
          image_url: string | null
          is_active: boolean
          location: string | null
          title: string
          updated_at: string
        }
        Insert: {
          city?: string
          created_at?: string
          description?: string | null
          event_date: string
          external_url?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          location?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          city?: string
          created_at?: string
          description?: string | null
          event_date?: string
          external_url?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          location?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      explore_places: {
        Row: {
          city: string
          created_at: string
          google_place_id: string | null
          id: string
          name: string
          photo_url: string | null
        }
        Insert: {
          city?: string
          created_at?: string
          google_place_id?: string | null
          id?: string
          name: string
          photo_url?: string | null
        }
        Update: {
          city?: string
          created_at?: string
          google_place_id?: string | null
          id?: string
          name?: string
          photo_url?: string | null
        }
        Relationships: []
      }
      influencers: {
        Row: {
          bio: string | null
          created_at: string | null
          email: string | null
          engagement_rate: number | null
          favorite_categories: string[] | null
          follower_count: number | null
          follows_viralist: boolean | null
          full_name: string | null
          id: string
          inactive_day2_sent_at: string | null
          instagram_handle: string | null
          is_banned: boolean | null
          is_verified: boolean | null
          last_active: string | null
          last_active_at: string | null
          pending_reason: string | null
          phone_number: string | null
          platform: Database["public"]["Enums"]["platform_type"]
          profile_image_url: string | null
          terms_accepted: boolean | null
          tiktok_handle: string | null
          user_account_id: string | null
          user_id: string
          username: string
          verification_status:
            | Database["public"]["Enums"]["verification_status"]
            | null
          viral_username: string | null
        }
        Insert: {
          bio?: string | null
          created_at?: string | null
          email?: string | null
          engagement_rate?: number | null
          favorite_categories?: string[] | null
          follower_count?: number | null
          follows_viralist?: boolean | null
          full_name?: string | null
          id?: string
          inactive_day2_sent_at?: string | null
          instagram_handle?: string | null
          is_banned?: boolean | null
          is_verified?: boolean | null
          last_active?: string | null
          last_active_at?: string | null
          pending_reason?: string | null
          phone_number?: string | null
          platform: Database["public"]["Enums"]["platform_type"]
          profile_image_url?: string | null
          terms_accepted?: boolean | null
          tiktok_handle?: string | null
          user_account_id?: string | null
          user_id: string
          username: string
          verification_status?:
            | Database["public"]["Enums"]["verification_status"]
            | null
          viral_username?: string | null
        }
        Update: {
          bio?: string | null
          created_at?: string | null
          email?: string | null
          engagement_rate?: number | null
          favorite_categories?: string[] | null
          follower_count?: number | null
          follows_viralist?: boolean | null
          full_name?: string | null
          id?: string
          inactive_day2_sent_at?: string | null
          instagram_handle?: string | null
          is_banned?: boolean | null
          is_verified?: boolean | null
          last_active?: string | null
          last_active_at?: string | null
          pending_reason?: string | null
          phone_number?: string | null
          platform?: Database["public"]["Enums"]["platform_type"]
          profile_image_url?: string | null
          terms_accepted?: boolean | null
          tiktok_handle?: string | null
          user_account_id?: string | null
          user_id?: string
          username?: string
          verification_status?:
            | Database["public"]["Enums"]["verification_status"]
            | null
          viral_username?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "influencers_user_account_id_fkey"
            columns: ["user_account_id"]
            isOneToOne: false
            referencedRelation: "user_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      manual_analytics_entries: {
        Row: {
          comment_count: number
          created_at: string
          id: string
          like_count: number
          post_monitoring_id: string
          proof_screenshot_url: string | null
          submitted_at: string
          user_id: string
        }
        Insert: {
          comment_count: number
          created_at?: string
          id?: string
          like_count: number
          post_monitoring_id: string
          proof_screenshot_url?: string | null
          submitted_at?: string
          user_id: string
        }
        Update: {
          comment_count?: number
          created_at?: string
          id?: string
          like_count?: number
          post_monitoring_id?: string
          proof_screenshot_url?: string | null
          submitted_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "manual_analytics_entries_post_monitoring_id_fkey"
            columns: ["post_monitoring_id"]
            isOneToOne: true
            referencedRelation: "post_monitoring"
            referencedColumns: ["id"]
          },
        ]
      }
      post_monitoring: {
        Row: {
          account_is_private: boolean | null
          comment_count: number | null
          created_at: string | null
          expires_at: string | null
          final_update_completed: boolean | null
          id: string
          last_checked: string | null
          like_count: number | null
          manual_entry_completed: boolean | null
          manual_entry_required: boolean | null
          platform: Database["public"]["Enums"]["platform_type"]
          post_url: string
          proof_screenshot_url: string | null
          status: Database["public"]["Enums"]["post_status"] | null
          submission_id: string
          warning_sent: boolean | null
        }
        Insert: {
          account_is_private?: boolean | null
          comment_count?: number | null
          created_at?: string | null
          expires_at?: string | null
          final_update_completed?: boolean | null
          id?: string
          last_checked?: string | null
          like_count?: number | null
          manual_entry_completed?: boolean | null
          manual_entry_required?: boolean | null
          platform: Database["public"]["Enums"]["platform_type"]
          post_url: string
          proof_screenshot_url?: string | null
          status?: Database["public"]["Enums"]["post_status"] | null
          submission_id: string
          warning_sent?: boolean | null
        }
        Update: {
          account_is_private?: boolean | null
          comment_count?: number | null
          created_at?: string | null
          expires_at?: string | null
          final_update_completed?: boolean | null
          id?: string
          last_checked?: string | null
          like_count?: number | null
          manual_entry_completed?: boolean | null
          manual_entry_required?: boolean | null
          platform?: Database["public"]["Enums"]["platform_type"]
          post_url?: string
          proof_screenshot_url?: string | null
          status?: Database["public"]["Enums"]["post_status"] | null
          submission_id?: string
          warning_sent?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "post_monitoring_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "task_submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      push_tokens: {
        Row: {
          created_at: string
          id: string
          platform: string
          token: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          platform?: string
          token: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          platform?: string
          token?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      qr_codes: {
        Row: {
          business_id: string
          campaign_id: string | null
          created_at: string
          id: string
          target_url: string
          token: string
        }
        Insert: {
          business_id: string
          campaign_id?: string | null
          created_at?: string
          id?: string
          target_url: string
          token: string
        }
        Update: {
          business_id?: string
          campaign_id?: string | null
          created_at?: string
          id?: string
          target_url?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "qr_codes_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "qr_codes_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      qr_scan_events: {
        Row: {
          cookie_fp: string | null
          id: number
          ip_hash: string | null
          occurred_at: string
          qr_code_id: string
          ua: string | null
          uniq_window: string
        }
        Insert: {
          cookie_fp?: string | null
          id?: number
          ip_hash?: string | null
          occurred_at?: string
          qr_code_id: string
          ua?: string | null
          uniq_window: string
        }
        Update: {
          cookie_fp?: string | null
          id?: number
          ip_hash?: string | null
          occurred_at?: string
          qr_code_id?: string
          ua?: string | null
          uniq_window?: string
        }
        Relationships: [
          {
            foreignKeyName: "qr_scan_events_qr_code_id_fkey"
            columns: ["qr_code_id"]
            isOneToOne: false
            referencedRelation: "qr_codes"
            referencedColumns: ["id"]
          },
        ]
      }
      qr_scans: {
        Row: {
          business_id: string
          converted_to_signup: boolean | null
          id: string
          ip_address: unknown
          scanned_at: string | null
          scanned_by: string | null
          user_agent: string | null
        }
        Insert: {
          business_id: string
          converted_to_signup?: boolean | null
          id?: string
          ip_address?: unknown
          scanned_at?: string | null
          scanned_by?: string | null
          user_agent?: string | null
        }
        Update: {
          business_id?: string
          converted_to_signup?: boolean | null
          id?: string
          ip_address?: unknown
          scanned_at?: string | null
          scanned_by?: string | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "qr_scans_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "qr_scans_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      qr_scans_daily: {
        Row: {
          business_id: string
          created_at: string
          id: string
          scan_count: number
          scan_date: string
          updated_at: string
        }
        Insert: {
          business_id: string
          created_at?: string
          id?: string
          scan_count?: number
          scan_date?: string
          updated_at?: string
        }
        Update: {
          business_id?: string
          created_at?: string
          id?: string
          scan_count?: number
          scan_date?: string
          updated_at?: string
        }
        Relationships: []
      }
      saved_businesses: {
        Row: {
          business_id: string
          created_at: string
          id: string
          user_id: string
        }
        Insert: {
          business_id: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          business_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_businesses_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saved_businesses_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      task_code_pool: {
        Row: {
          assigned_at: string | null
          assigned_influencer_id: string | null
          assigned_voucher_id: string | null
          code: string
          created_at: string
          id: string
          task_id: string
        }
        Insert: {
          assigned_at?: string | null
          assigned_influencer_id?: string | null
          assigned_voucher_id?: string | null
          code: string
          created_at?: string
          id?: string
          task_id: string
        }
        Update: {
          assigned_at?: string | null
          assigned_influencer_id?: string | null
          assigned_voucher_id?: string | null
          code?: string
          created_at?: string
          id?: string
          task_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_code_pool_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "public_tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_code_pool_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      task_submissions: {
        Row: {
          id: string
          influencer_id: string
          proof_url: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          reward_photo_url: string | null
          status: Database["public"]["Enums"]["submission_status"] | null
          submitted_at: string | null
          task_id: string
          tips_comments: string | null
        }
        Insert: {
          id?: string
          influencer_id: string
          proof_url?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          reward_photo_url?: string | null
          status?: Database["public"]["Enums"]["submission_status"] | null
          submitted_at?: string | null
          task_id: string
          tips_comments?: string | null
        }
        Update: {
          id?: string
          influencer_id?: string
          proof_url?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          reward_photo_url?: string | null
          status?: Database["public"]["Enums"]["submission_status"] | null
          submitted_at?: string | null
          task_id?: string
          tips_comments?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "task_submissions_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "public_tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_submissions_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      tasks: {
        Row: {
          business_id: string
          content_formats: string[] | null
          created_at: string | null
          custom_voucher_prefix: string | null
          description: string
          expires_at: string | null
          id: string
          inspiration_images: string[] | null
          inspiration_links: string[] | null
          is_repeatable: boolean | null
          platform: Database["public"]["Enums"]["platform_type"]
          quantity: number
          redemption_method: string
          repeat_allowed: boolean | null
          reward: number
          reward_description: string
          status: Database["public"]["Enums"]["task_status"] | null
          title: string
          updated_at: string | null
        }
        Insert: {
          business_id: string
          content_formats?: string[] | null
          created_at?: string | null
          custom_voucher_prefix?: string | null
          description: string
          expires_at?: string | null
          id?: string
          inspiration_images?: string[] | null
          inspiration_links?: string[] | null
          is_repeatable?: boolean | null
          platform: Database["public"]["Enums"]["platform_type"]
          quantity?: number
          redemption_method?: string
          repeat_allowed?: boolean | null
          reward: number
          reward_description: string
          status?: Database["public"]["Enums"]["task_status"] | null
          title: string
          updated_at?: string | null
        }
        Update: {
          business_id?: string
          content_formats?: string[] | null
          created_at?: string | null
          custom_voucher_prefix?: string | null
          description?: string
          expires_at?: string | null
          id?: string
          inspiration_images?: string[] | null
          inspiration_links?: string[] | null
          is_repeatable?: boolean | null
          platform?: Database["public"]["Enums"]["platform_type"]
          quantity?: number
          redemption_method?: string
          repeat_allowed?: boolean | null
          reward?: number
          reward_description?: string
          status?: Database["public"]["Enums"]["task_status"] | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tasks_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      user_accounts: {
        Row: {
          created_at: string | null
          email: string
          id: string
          instagram_handle: string | null
          tiktok_handle: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          email: string
          id?: string
          instagram_handle?: string | null
          tiktok_handle?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          email?: string
          id?: string
          instagram_handle?: string | null
          tiktok_handle?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_warnings: {
        Row: {
          created_at: string | null
          id: string
          post_monitoring_id: string | null
          reason: string | null
          user_id: string
          warning_type: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          post_monitoring_id?: string | null
          reason?: string | null
          user_id: string
          warning_type: string
        }
        Update: {
          created_at?: string | null
          id?: string
          post_monitoring_id?: string | null
          reason?: string | null
          user_id?: string
          warning_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_warnings_post_monitoring_id_fkey"
            columns: ["post_monitoring_id"]
            isOneToOne: false
            referencedRelation: "post_monitoring"
            referencedColumns: ["id"]
          },
        ]
      }
      verification_queue: {
        Row: {
          created_at: string | null
          engagement_rate: number | null
          follower_count: number | null
          follows_viralist: boolean | null
          id: string
          instagram_handle: string | null
          notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["verification_status"] | null
          tiktok_handle: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          engagement_rate?: number | null
          follower_count?: number | null
          follows_viralist?: boolean | null
          id?: string
          instagram_handle?: string | null
          notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["verification_status"] | null
          tiktok_handle?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          engagement_rate?: number | null
          follower_count?: number | null
          follows_viralist?: boolean | null
          id?: string
          instagram_handle?: string | null
          notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["verification_status"] | null
          tiktok_handle?: string | null
          user_id?: string
        }
        Relationships: []
      }
      voucher_redemptions: {
        Row: {
          business_id: string
          code: string
          created_at: string
          id: string
          outcome: string
          redeemed_by: string | null
          voucher_id: string | null
        }
        Insert: {
          business_id: string
          code: string
          created_at?: string
          id?: string
          outcome: string
          redeemed_by?: string | null
          voucher_id?: string | null
        }
        Update: {
          business_id?: string
          code?: string
          created_at?: string
          id?: string
          outcome?: string
          redeemed_by?: string | null
          voucher_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "voucher_redemptions_voucher_id_fkey"
            columns: ["voucher_id"]
            isOneToOne: false
            referencedRelation: "vouchers"
            referencedColumns: ["id"]
          },
        ]
      }
      vouchers: {
        Row: {
          approved_at: string
          business_city_snapshot: string | null
          business_id: string
          business_name_snapshot: string | null
          code: string
          created_at: string
          expires_at: string | null
          id: string
          influencer_id: string
          redeemed_at: string | null
          redeemed_by: string | null
          reward_first_viewed_at: string | null
          status: string
          task_id: string
          task_title_snapshot: string | null
          updated_at: string
        }
        Insert: {
          approved_at?: string
          business_city_snapshot?: string | null
          business_id: string
          business_name_snapshot?: string | null
          code: string
          created_at?: string
          expires_at?: string | null
          id?: string
          influencer_id: string
          redeemed_at?: string | null
          redeemed_by?: string | null
          reward_first_viewed_at?: string | null
          status?: string
          task_id: string
          task_title_snapshot?: string | null
          updated_at?: string
        }
        Update: {
          approved_at?: string
          business_city_snapshot?: string | null
          business_id?: string
          business_name_snapshot?: string | null
          code?: string
          created_at?: string
          expires_at?: string | null
          id?: string
          influencer_id?: string
          redeemed_at?: string | null
          redeemed_by?: string | null
          reward_first_viewed_at?: string | null
          status?: string
          task_id?: string
          task_title_snapshot?: string | null
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      business_directory: {
        Row: {
          business_name: string | null
          created_at: string | null
          description: string | null
          id: string | null
          industry: Database["public"]["Enums"]["industry_type"] | null
          is_active: boolean | null
          location: string | null
          logo_url: string | null
        }
        Insert: {
          business_name?: string | null
          created_at?: string | null
          description?: string | null
          id?: string | null
          industry?: Database["public"]["Enums"]["industry_type"] | null
          is_active?: boolean | null
          location?: string | null
          logo_url?: string | null
        }
        Update: {
          business_name?: string | null
          created_at?: string | null
          description?: string | null
          id?: string | null
          industry?: Database["public"]["Enums"]["industry_type"] | null
          is_active?: boolean | null
          location?: string | null
          logo_url?: string | null
        }
        Relationships: []
      }
      public_tasks: {
        Row: {
          business_id: string | null
          business_name: string | null
          created_at: string | null
          description: string | null
          id: string | null
          location: string | null
          platform: Database["public"]["Enums"]["platform_type"] | null
          quantity: number | null
          reward: number | null
          reward_description: string | null
          title: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tasks_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_directory"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      qr_scans_per_code: {
        Row: {
          qr_code_id: string | null
          scans: number | null
        }
        Relationships: [
          {
            foreignKeyName: "qr_scan_events_qr_code_id_fkey"
            columns: ["qr_code_id"]
            isOneToOne: false
            referencedRelation: "qr_codes"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      activate_staff_account: {
        Args: { p_invite_token: string; p_user_id: string }
        Returns: Json
      }
      admin_add_ambassador: { Args: { p_email: string }; Returns: Json }
      admin_get_ambassador_referrals: {
        Args: { p_ambassador_id: string }
        Returns: {
          activated_at: string
          email: string
          full_name: string
          is_banned: boolean
          referred_at: string
          referred_user_id: string
          username: string
        }[]
      }
      admin_list_ambassadors: {
        Args: never
        Returns: {
          activated: number
          clicks: number
          code: string
          created_at: string
          deactivated_at: string
          email: string
          full_name: string
          id: string
          is_active: boolean
          signups: number
          user_id: string
          username: string
        }[]
      }
      admin_remove_ambassador: {
        Args: { p_ambassador_id: string }
        Returns: Json
      }
      admin_set_ambassador_active: {
        Args: { p_active: boolean; p_ambassador_id: string }
        Returns: Json
      }
      admin_update_influencer_verification: {
        Args: {
          follows_viralist_val?: boolean
          is_verified_val?: boolean
          new_status: string
          reason_text?: string
          target_user_id: string
        }
        Returns: boolean
      }
      claim_ambassador_referral: { Args: { p_code: string }; Returns: Json }
      cleanup_expired_admin_codes: { Args: never; Returns: number }
      create_business_qr_code: {
        Args: { p_business_id: string }
        Returns: string
      }
      delete_suspended_business: {
        Args: { p_admin_user_id: string; p_business_id: string }
        Returns: Json
      }
      ensure_influencer_profile: { Args: { p_user_id: string }; Returns: Json }
      generate_admin_verification_code: {
        Args: { admin_email: string }
        Returns: string
      }
      generate_admin_verification_code_with_rate_limit: {
        Args: { admin_email: string }
        Returns: Json
      }
      generate_ambassador_code: { Args: never; Returns: string }
      generate_qr_token: { Args: never; Returns: string }
      generate_viral_username: { Args: never; Returns: string }
      get_business_analytics: {
        Args: { target_business_id: string }
        Returns: Json
      }
      get_business_qr_analytics: {
        Args: { p_business_id: string }
        Returns: Json
      }
      get_category_leaderboard: {
        Args: { category_name: string }
        Returns: {
          first_place_count: number
          name: string
          place_id: string
          ranking_count: number
          total_points: number
        }[]
      }
      get_category_voter_count: {
        Args: { category_name: string }
        Returns: number
      }
      get_my_ambassador_referrals: {
        Args: never
        Returns: {
          activated_at: string
          full_name: string
          instagram_handle: string
          referred_at: string
          referred_user_id: string
          username: string
        }[]
      }
      get_public_influencer_profiles: {
        Args: { user_ids: string[] }
        Returns: {
          full_name: string
          profile_image_url: string
          user_id: string
          username: string
          viral_username: string
        }[]
      }
      get_staff_business_id: { Args: { p_user_id: string }; Returns: string }
      get_task_approved_counts: {
        Args: { p_task_ids: string[] }
        Returns: {
          approved_count: number
          task_id: string
        }[]
      }
      get_user_email: { Args: { user_id: string }; Returns: string }
      get_user_email_safe: { Args: { user_id: string }; Returns: string }
      increment_qr_scan: {
        Args: { target_business_id: string }
        Returns: undefined
      }
      is_admin_email: { Args: { email_address: string }; Returns: boolean }
      is_business_staff: {
        Args: { p_business_id: string; p_user_id: string }
        Returns: boolean
      }
      is_platform_admin: { Args: never; Returns: boolean }
      is_user_admin: { Args: { _user_id: string }; Returns: boolean }
      mark_reward_viewed: { Args: { p_task_id: string }; Returns: string }
      queue_admin_notification: {
        Args: {
          p_action: string
          p_admin_user_id: string
          p_details?: Json
          p_notification_type: string
          p_target_id: string
          p_target_type: string
        }
        Returns: string
      }
      redeem_voucher: {
        Args: { p_business_id: string; p_code: string; p_redeemed_by?: string }
        Returns: Json
      }
      suspend_business: {
        Args: {
          p_admin_user_id: string
          p_business_id: string
          p_reason: string
        }
        Returns: Json
      }
      track_ambassador_click: { Args: { p_code: string }; Returns: boolean }
      update_business_analytics_monthly: { Args: never; Returns: undefined }
      verify_admin_code: {
        Args: { admin_email: string; submitted_code: string }
        Returns: boolean
      }
      verify_admin_code_enhanced: {
        Args: { admin_email: string; submitted_code: string }
        Returns: Json
      }
    }
    Enums: {
      admin_role: "viewer" | "moderator" | "developer"
      industry_type:
        | "restaurant"
        | "retail"
        | "fitness"
        | "beauty"
        | "entertainment"
        | "healthcare"
        | "education"
        | "technology"
        | "other"
      platform_type: "instagram" | "tiktok" | "youtube" | "twitter" | "facebook"
      post_status: "healthy" | "tag_missing" | "deleted" | "expired"
      submission_status: "pending" | "approved" | "rejected"
      task_status: "live" | "paused" | "completed" | "deleted" | "full"
      verification_status: "pending" | "approved" | "rejected"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      admin_role: ["viewer", "moderator", "developer"],
      industry_type: [
        "restaurant",
        "retail",
        "fitness",
        "beauty",
        "entertainment",
        "healthcare",
        "education",
        "technology",
        "other",
      ],
      platform_type: ["instagram", "tiktok", "youtube", "twitter", "facebook"],
      post_status: ["healthy", "tag_missing", "deleted", "expired"],
      submission_status: ["pending", "approved", "rejected"],
      task_status: ["live", "paused", "completed", "deleted", "full"],
      verification_status: ["pending", "approved", "rejected"],
    },
  },
} as const
