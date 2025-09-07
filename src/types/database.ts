export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          full_name: string | null
          avatar_url: string | null
          subscription_tier: 'free' | 'pro' | 'enterprise'
          subscription_status: 'active' | 'inactive' | 'canceled' | 'past_due'
          subscription_id: string | null
          customer_id: string | null
          trial_ends_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          avatar_url?: string | null
          subscription_tier?: 'free' | 'pro' | 'enterprise'
          subscription_status?: 'active' | 'inactive' | 'canceled' | 'past_due'
          subscription_id?: string | null
          customer_id?: string | null
          trial_ends_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          avatar_url?: string | null
          subscription_tier?: 'free' | 'pro' | 'enterprise'
          subscription_status?: 'active' | 'inactive' | 'canceled' | 'past_due'
          subscription_id?: string | null
          customer_id?: string | null
          trial_ends_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      contracts: {
        Row: {
          id: string
          user_id: string
          title: string
          type: string
          content: string
          status: 'draft' | 'generated' | 'reviewed' | 'finalized'
          template_data: Record<string, any> | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          type: string
          content: string
          status?: 'draft' | 'generated' | 'reviewed' | 'finalized'
          template_data?: Record<string, any> | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          type?: string
          content?: string
          status?: 'draft' | 'generated' | 'reviewed' | 'finalized'
          template_data?: Record<string, any> | null
          created_at?: string
          updated_at?: string
        }
      }
      contract_templates: {
        Row: {
          id: string
          name: string
          type: string
          description: string | null
          template_content: string
          fields: Record<string, any>
          is_active: boolean
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          type: string
          description?: string | null
          template_content: string
          fields: Record<string, any>
          is_active?: boolean
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          type?: string
          description?: string | null
          template_content?: string
          fields?: Record<string, any>
          is_active?: boolean
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      compliance_deadlines: {
        Row: {
          id: string
          title: string
          description: string | null
          deadline_date: string
          category: string
          is_recurring: boolean
          recurrence_pattern: string | null
          is_system_generated: boolean
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description?: string | null
          deadline_date: string
          category: string
          is_recurring?: boolean
          recurrence_pattern?: string | null
          is_system_generated?: boolean
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string | null
          deadline_date?: string
          category?: string
          is_recurring?: boolean
          recurrence_pattern?: string | null
          is_system_generated?: boolean
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      user_reminders: {
        Row: {
          id: string
          user_id: string
          deadline_id: string
          reminder_date: string
          is_sent: boolean
          reminder_type: 'email' | 'sms' | 'whatsapp'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          deadline_id: string
          reminder_date: string
          is_sent?: boolean
          reminder_type: 'email' | 'sms' | 'whatsapp'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          deadline_id?: string
          reminder_date?: string
          is_sent?: boolean
          reminder_type?: 'email' | 'sms' | 'whatsapp'
          created_at?: string
          updated_at?: string
        }
      }
      chat_history: {
        Row: {
          id: string
          user_id: string
          message: string
          response: string
          context: Record<string, any> | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          message: string
          response: string
          context?: Record<string, any> | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          message?: string
          response?: string
          context?: Record<string, any> | null
          created_at?: string
        }
      }
      compliance_checklist: {
        Row: {
          id: string
          user_id: string
          category: string
          item: string
          is_completed: boolean
          notes: string | null
          due_date: string | null
          priority: 'low' | 'medium' | 'high'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          category: string
          item: string
          is_completed?: boolean
          notes?: string | null
          due_date?: string | null
          priority?: 'low' | 'medium' | 'high'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          category?: string
          item?: string
          is_completed?: boolean
          notes?: string | null
          due_date?: string | null
          priority?: 'low' | 'medium' | 'high'
          created_at?: string
          updated_at?: string
        }
      }
      audit_logs: {
        Row: {
          id: string
          user_id: string | null
          action: string
          resource_type: string
          resource_id: string | null
          details: Record<string, any> | null
          ip_address: string | null
          user_agent: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          action: string
          resource_type: string
          resource_id?: string | null
          details?: Record<string, any> | null
          ip_address?: string | null
          user_agent?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          action?: string
          resource_type?: string
          resource_id?: string | null
          details?: Record<string, any> | null
          ip_address?: string | null
          user_agent?: string | null
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      subscription_tier: 'free' | 'pro' | 'enterprise'
      subscription_status: 'active' | 'inactive' | 'canceled' | 'past_due'
      contract_status: 'draft' | 'generated' | 'reviewed' | 'finalized'
      reminder_type: 'email' | 'sms' | 'whatsapp'
      priority_level: 'low' | 'medium' | 'high'
    }
  }
}




