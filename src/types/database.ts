export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string | null
          full_name: string | null
          avatar_url: string | null
          tier: string
          is_god_mode: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email?: string | null
          full_name?: string | null
          avatar_url?: string | null
          tier?: string
          is_god_mode?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          email?: string | null
          full_name?: string | null
          avatar_url?: string | null
          tier?: string
          is_god_mode?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      ai_credits: {
        Row: { user_id: string; balance: number; lifetime_purchased: number; lifetime_used: number; updated_at: string }
        Insert: { user_id: string; balance?: number; lifetime_purchased?: number; lifetime_used?: number; updated_at?: string }
        Update: { balance?: number; lifetime_purchased?: number; lifetime_used?: number; updated_at?: string }
        Relationships: []
      }
      ai_credit_transactions: {
        Row: {
          id: string
          user_id: string
          type: string
          amount: number
          balance_after: number
          description: string | null
          tool_used: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          type: string
          amount: number
          balance_after: number
          description?: string | null
          tool_used?: string | null
          created_at?: string
        }
        Update: never
        Relationships: []
      }
      subscriptions: {
        Row: {
          id: string
          user_id: string
          stripe_subscription_id: string | null
          stripe_customer_id: string | null
          status: string
          tier: string
          current_period_end: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          stripe_subscription_id?: string | null
          stripe_customer_id?: string | null
          status?: string
          tier?: string
          current_period_end?: string | null
          created_at?: string
        }
        Update: {
          stripe_subscription_id?: string | null
          stripe_customer_id?: string | null
          status?: string
          tier?: string
          current_period_end?: string | null
        }
        Relationships: []
      }
      usage_logs: {
        Row: {
          id: string
          user_id: string
          tool_name: string
          credits_charged: number
          status: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          tool_name: string
          credits_charged?: number
          status?: string
          created_at?: string
        }
        Update: never
        Relationships: []
      }
      document_embeddings: {
        Row: {
          id: string
          document_id: string
          user_id: string
          chunk_text: string
          chunk_index: number
          embedding: string
          created_at: string
        }
        Insert: {
          id?: string
          document_id: string
          user_id: string
          chunk_text: string
          chunk_index: number
          embedding?: string
          created_at?: string
        }
        Update: never
        Relationships: []
      }
      api_keys: {
        Row: {
          id: string
          user_id: string
          key_hash: string
          key_prefix: string
          name: string | null
          is_revoked: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          key_hash: string
          key_prefix: string
          name?: string | null
          is_revoked?: boolean
          created_at?: string
        }
        Update: { is_revoked?: boolean; name?: string | null }
        Relationships: []
      }
      webhooks: {
        Row: {
          id: string
          user_id: string
          url: string
          events: string[]
          secret: string
          is_active: boolean
          failure_count: number
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          url: string
          events?: string[]
          secret: string
          is_active?: boolean
          failure_count?: number
          created_at?: string
        }
        Update: { url?: string; is_active?: boolean; failure_count?: number }
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: {
      deduct_ai_credit: {
        Args: { p_user_id: string; p_amount: number; p_tool: string }
        Returns: boolean
      }
      add_ai_credit: {
        Args: { p_user_id: string; p_amount: number; p_type?: string; p_description?: string | null }
        Returns: number
      }
      is_god_mode: { Args: Record<string, never>; Returns: boolean }
    }
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
