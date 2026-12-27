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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      ai_assessments: {
        Row: {
          actor_id: string | null
          application_id: string
          created_at: string
          id: string
          model: string
          priority: string | null
          prompt: string
          recommendation: string | null
          red_flags: Json | null
          response: Json
          score: number | null
          summary: string | null
        }
        Insert: {
          actor_id?: string | null
          application_id: string
          created_at?: string
          id?: string
          model: string
          priority?: string | null
          prompt: string
          recommendation?: string | null
          red_flags?: Json | null
          response: Json
          score?: number | null
          summary?: string | null
        }
        Update: {
          actor_id?: string | null
          application_id?: string
          created_at?: string
          id?: string
          model?: string
          priority?: string | null
          prompt?: string
          recommendation?: string | null
          red_flags?: Json | null
          response?: Json
          score?: number | null
          summary?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_assessments_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
        ]
      }
      applications: {
        Row: {
          applicant_id: string
          case_stage: Database["public"]["Enums"]["case_stage"]
          city: string | null
          country: string
          created_at: string
          currency: string | null
          full_name: string
          household_size: number | null
          hsi_band: Database["public"]["Enums"]["hsi_band"] | null
          hsi_score: number | null
          id: string
          need_type: Database["public"]["Enums"]["campaign_category"]
          phone: string | null
          photos: string[]
          program_id: string | null
          requested_amount: number | null
          reviewed_at: string | null
          reviewed_by: string | null
          reviewer_notes: string | null
          situation: string
          sla_due_at: string | null
          status: Database["public"]["Enums"]["application_status"]
          updated_at: string
        }
        Insert: {
          applicant_id: string
          case_stage?: Database["public"]["Enums"]["case_stage"]
          city?: string | null
          country: string
          created_at?: string
          currency?: string | null
          full_name: string
          household_size?: number | null
          hsi_band?: Database["public"]["Enums"]["hsi_band"] | null
          hsi_score?: number | null
          id?: string
          need_type: Database["public"]["Enums"]["campaign_category"]
          phone?: string | null
          photos?: string[]
          program_id?: string | null
          requested_amount?: number | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          reviewer_notes?: string | null
          situation: string
          sla_due_at?: string | null
          status?: Database["public"]["Enums"]["application_status"]
          updated_at?: string
        }
        Update: {
          applicant_id?: string
          case_stage?: Database["public"]["Enums"]["case_stage"]
          city?: string | null
          country?: string
          created_at?: string
          currency?: string | null
          full_name?: string
          household_size?: number | null
          hsi_band?: Database["public"]["Enums"]["hsi_band"] | null
          hsi_score?: number | null
          id?: string
          need_type?: Database["public"]["Enums"]["campaign_category"]
          phone?: string | null
          photos?: string[]
          program_id?: string | null
          requested_amount?: number | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          reviewer_notes?: string | null
          situation?: string
          sla_due_at?: string | null
          status?: Database["public"]["Enums"]["application_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "applications_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "programs"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_log: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          metadata: Json | null
        }
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          metadata?: Json | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          metadata?: Json | null
        }
        Relationships: []
      }
      campaign_updates: {
        Row: {
          body: string
          campaign_id: string
          created_at: string
          id: string
          posted_by: string | null
          title: string
        }
        Insert: {
          body: string
          campaign_id: string
          created_at?: string
          id?: string
          posted_by?: string | null
          title: string
        }
        Update: {
          body?: string
          campaign_id?: string
          created_at?: string
          id?: string
          posted_by?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_updates_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      campaigns: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          category: Database["public"]["Enums"]["campaign_category"]
          city: string | null
          country: string | null
          cover_image_url: string | null
          created_at: string
          created_by: string | null
          currency: string
          description: string | null
          goal_amount: number
          id: string
          raised_amount: number
          slug: string
          status: Database["public"]["Enums"]["campaign_status"]
          summary: string
          title: string
          updated_at: string
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          category?: Database["public"]["Enums"]["campaign_category"]
          city?: string | null
          country?: string | null
          cover_image_url?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string | null
          goal_amount: number
          id?: string
          raised_amount?: number
          slug: string
          status?: Database["public"]["Enums"]["campaign_status"]
          summary: string
          title: string
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          category?: Database["public"]["Enums"]["campaign_category"]
          city?: string | null
          country?: string | null
          cover_image_url?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string | null
          goal_amount?: number
          id?: string
          raised_amount?: number
          slug?: string
          status?: Database["public"]["Enums"]["campaign_status"]
          summary?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      case_events: {
        Row: {
          actor_id: string
          application_id: string
          created_at: string
          from_stage: Database["public"]["Enums"]["case_stage"] | null
          id: string
          metadata: Json | null
          note: string
          to_stage: Database["public"]["Enums"]["case_stage"]
        }
        Insert: {
          actor_id: string
          application_id: string
          created_at?: string
          from_stage?: Database["public"]["Enums"]["case_stage"] | null
          id?: string
          metadata?: Json | null
          note: string
          to_stage: Database["public"]["Enums"]["case_stage"]
        }
        Update: {
          actor_id?: string
          application_id?: string
          created_at?: string
          from_stage?: Database["public"]["Enums"]["case_stage"] | null
          id?: string
          metadata?: Json | null
          note?: string
          to_stage?: Database["public"]["Enums"]["case_stage"]
        }
        Relationships: [
          {
            foreignKeyName: "case_events_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          handled_at: string | null
          handled_by: string | null
          id: string
          message: string
          name: string
          status: string
          subject: string | null
        }
        Insert: {
          created_at?: string
          email: string
          handled_at?: string | null
          handled_by?: string | null
          id?: string
          message: string
          name: string
          status?: string
          subject?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          handled_at?: string | null
          handled_by?: string | null
          id?: string
          message?: string
          name?: string
          status?: string
          subject?: string | null
        }
        Relationships: []
      }
      csr_partnerships: {
        Row: {
          company_name: string
          contact_name: string
          created_at: string
          currency: string
          email: string
          estimated_budget: number | null
          id: string
          message: string | null
          partnership_type: string
          phone: string | null
          status: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          company_name: string
          contact_name: string
          created_at?: string
          currency?: string
          email: string
          estimated_budget?: number | null
          id?: string
          message?: string | null
          partnership_type: string
          phone?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          company_name?: string
          contact_name?: string
          created_at?: string
          currency?: string
          email?: string
          estimated_budget?: number | null
          id?: string
          message?: string | null
          partnership_type?: string
          phone?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      decision_log: {
        Row: {
          actor_id: string
          ai_assessment_id: string | null
          created_at: string
          entity_id: string
          entity_type: string
          from_status: string | null
          id: string
          metadata: Json | null
          reason: string
          to_status: string
        }
        Insert: {
          actor_id: string
          ai_assessment_id?: string | null
          created_at?: string
          entity_id: string
          entity_type: string
          from_status?: string | null
          id?: string
          metadata?: Json | null
          reason: string
          to_status: string
        }
        Update: {
          actor_id?: string
          ai_assessment_id?: string | null
          created_at?: string
          entity_id?: string
          entity_type?: string
          from_status?: string | null
          id?: string
          metadata?: Json | null
          reason?: string
          to_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "decision_log_ai_assessment_id_fkey"
            columns: ["ai_assessment_id"]
            isOneToOne: false
            referencedRelation: "ai_assessments"
            referencedColumns: ["id"]
          },
        ]
      }
      donation_allocations: {
        Row: {
          amount: number
          application_id: string | null
          created_at: string
          created_by: string | null
          currency: string
          donation_id: string
          id: string
          note: string | null
          status: string
          updated_at: string
        }
        Insert: {
          amount: number
          application_id?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          donation_id: string
          id?: string
          note?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          amount?: number
          application_id?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          donation_id?: string
          id?: string
          note?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "donation_allocations_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "donation_allocations_donation_id_fkey"
            columns: ["donation_id"]
            isOneToOne: false
            referencedRelation: "donations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "donation_allocations_donation_id_fkey"
            columns: ["donation_id"]
            isOneToOne: false
            referencedRelation: "public_donation_feed"
            referencedColumns: ["id"]
          },
        ]
      }
      donations: {
        Row: {
          amount: number
          application_id: string | null
          campaign_id: string | null
          created_at: string
          currency: string
          display_name: string | null
          donor_email: string | null
          donor_id: string | null
          donor_phone: string | null
          fund_type: string
          id: string
          is_anonymous: boolean
          message: string | null
          provider: string
          provider_payment_id: string | null
          status: Database["public"]["Enums"]["donation_status"]
          subprogram: string | null
        }
        Insert: {
          amount: number
          application_id?: string | null
          campaign_id?: string | null
          created_at?: string
          currency?: string
          display_name?: string | null
          donor_email?: string | null
          donor_id?: string | null
          donor_phone?: string | null
          fund_type?: string
          id?: string
          is_anonymous?: boolean
          message?: string | null
          provider?: string
          provider_payment_id?: string | null
          status?: Database["public"]["Enums"]["donation_status"]
          subprogram?: string | null
        }
        Update: {
          amount?: number
          application_id?: string | null
          campaign_id?: string | null
          created_at?: string
          currency?: string
          display_name?: string | null
          donor_email?: string | null
          donor_id?: string | null
          donor_phone?: string | null
          fund_type?: string
          id?: string
          is_anonymous?: boolean
          message?: string | null
          provider?: string
          provider_payment_id?: string | null
          status?: Database["public"]["Enums"]["donation_status"]
          subprogram?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "donations_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "donations_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      faqs: {
        Row: {
          answer: string
          category: string | null
          created_at: string
          id: string
          is_visible: boolean
          question: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          answer: string
          category?: string | null
          created_at?: string
          id?: string
          is_visible?: boolean
          question: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          answer?: string
          category?: string | null
          created_at?: string
          id?: string
          is_visible?: boolean
          question?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      grievances: {
        Row: {
          applicant_name: string
          contact_email: string | null
          contact_phone: string | null
          created_at: string
          details: string
          governorate: string | null
          grievance_type: string
          id: string
          reference_code: string | null
          resolution_note: string | null
          reviewed_by: string | null
          sla_due_at: string
          status: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          applicant_name: string
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          details: string
          governorate?: string | null
          grievance_type: string
          id?: string
          reference_code?: string | null
          resolution_note?: string | null
          reviewed_by?: string | null
          sla_due_at?: string
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          applicant_name?: string
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          details?: string
          governorate?: string | null
          grievance_type?: string
          id?: string
          reference_code?: string | null
          resolution_note?: string | null
          reviewed_by?: string | null
          sla_due_at?: string
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      housing_vacancies: {
        Row: {
          area_sqm: number | null
          available_from: string | null
          city: string | null
          contact_phone: string | null
          created_at: string
          currency: string
          governorate: string
          id: string
          monthly_rent: number | null
          notes: string | null
          offer_type: Database["public"]["Enums"]["vacancy_offer"]
          owner_id: string
          rooms: number
          status: Database["public"]["Enums"]["vacancy_status"]
          unit_condition: string | null
          unit_type: string
          updated_at: string
        }
        Insert: {
          area_sqm?: number | null
          available_from?: string | null
          city?: string | null
          contact_phone?: string | null
          created_at?: string
          currency?: string
          governorate: string
          id?: string
          monthly_rent?: number | null
          notes?: string | null
          offer_type?: Database["public"]["Enums"]["vacancy_offer"]
          owner_id: string
          rooms?: number
          status?: Database["public"]["Enums"]["vacancy_status"]
          unit_condition?: string | null
          unit_type: string
          updated_at?: string
        }
        Update: {
          area_sqm?: number | null
          available_from?: string | null
          city?: string | null
          contact_phone?: string | null
          created_at?: string
          currency?: string
          governorate?: string
          id?: string
          monthly_rent?: number | null
          notes?: string | null
          offer_type?: Database["public"]["Enums"]["vacancy_offer"]
          owner_id?: string
          rooms?: number
          status?: Database["public"]["Enums"]["vacancy_status"]
          unit_condition?: string | null
          unit_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      hsi_assessments: {
        Row: {
          actor_id: string | null
          answers: Json
          application_id: string
          band: Database["public"]["Enums"]["hsi_band"]
          created_at: string
          factor_scores: Json
          id: string
          notes: string | null
          score: number
        }
        Insert: {
          actor_id?: string | null
          answers: Json
          application_id: string
          band: Database["public"]["Enums"]["hsi_band"]
          created_at?: string
          factor_scores: Json
          id?: string
          notes?: string | null
          score: number
        }
        Update: {
          actor_id?: string | null
          answers?: Json
          application_id?: string
          band?: Database["public"]["Enums"]["hsi_band"]
          created_at?: string
          factor_scores?: Json
          id?: string
          notes?: string | null
          score?: number
        }
        Relationships: [
          {
            foreignKeyName: "hsi_assessments_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
        ]
      }
      incoming_ai_summaries: {
        Row: {
          actor_id: string
          contact_message_id: string | null
          created_at: string
          donation_id: string | null
          human_financial_review_required: boolean
          id: string
          model: string
          priority: string
          reason: string
          summary: string
        }
        Insert: {
          actor_id?: string
          contact_message_id?: string | null
          created_at?: string
          donation_id?: string | null
          human_financial_review_required?: boolean
          id?: string
          model: string
          priority: string
          reason: string
          summary: string
        }
        Update: {
          actor_id?: string
          contact_message_id?: string | null
          created_at?: string
          donation_id?: string | null
          human_financial_review_required?: boolean
          id?: string
          model?: string
          priority?: string
          reason?: string
          summary?: string
        }
        Relationships: [
          {
            foreignKeyName: "incoming_ai_summaries_contact_message_id_fkey"
            columns: ["contact_message_id"]
            isOneToOne: false
            referencedRelation: "contact_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "incoming_ai_summaries_donation_id_fkey"
            columns: ["donation_id"]
            isOneToOne: false
            referencedRelation: "donations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "incoming_ai_summaries_donation_id_fkey"
            columns: ["donation_id"]
            isOneToOne: false
            referencedRelation: "public_donation_feed"
            referencedColumns: ["id"]
          },
        ]
      }
      newsletter_subscribers: {
        Row: {
          created_at: string
          email: string
          id: string
          is_active: boolean
          locale: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          is_active?: boolean
          locale?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          is_active?: boolean
          locale?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          id: string
          is_read: boolean
          link: string | null
          title: string
          type: string
          user_id: string
        }
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          title: string
          type: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      partner_documents: {
        Row: {
          created_at: string
          doc_type: string
          expires_on: string | null
          id: string
          partner_id: string
          review_status: Database["public"]["Enums"]["verification_status"]
          reviewer_notes: string | null
          storage_path: string
          title: string
          updated_at: string
          uploaded_by: string | null
        }
        Insert: {
          created_at?: string
          doc_type: string
          expires_on?: string | null
          id?: string
          partner_id: string
          review_status?: Database["public"]["Enums"]["verification_status"]
          reviewer_notes?: string | null
          storage_path: string
          title: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          doc_type?: string
          expires_on?: string | null
          id?: string
          partner_id?: string
          review_status?: Database["public"]["Enums"]["verification_status"]
          reviewer_notes?: string | null
          storage_path?: string
          title?: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "partner_documents_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_past_projects: {
        Row: {
          completed_on: string | null
          created_at: string
          created_by: string | null
          currency: string
          description: string | null
          id: string
          location: string | null
          outcome: string | null
          partner_id: string
          started_on: string | null
          title: string
          updated_at: string
          value_amount: number | null
        }
        Insert: {
          completed_on?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string | null
          id?: string
          location?: string | null
          outcome?: string | null
          partner_id: string
          started_on?: string | null
          title: string
          updated_at?: string
          value_amount?: number | null
        }
        Update: {
          completed_on?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string | null
          id?: string
          location?: string | null
          outcome?: string | null
          partner_id?: string
          started_on?: string | null
          title?: string
          updated_at?: string
          value_amount?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "partner_past_projects_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_resource_allocations: {
        Row: {
          application_id: string | null
          campaign_id: string | null
          committed_at: string | null
          created_at: string
          created_by: string | null
          currency: string
          delivered_at: string | null
          description: string
          id: string
          notes: string | null
          partner_id: string
          quantity: number | null
          resource_kind: Database["public"]["Enums"]["resource_kind"]
          status: Database["public"]["Enums"]["resource_status"]
          unit: string | null
          updated_at: string
          value_amount: number | null
        }
        Insert: {
          application_id?: string | null
          campaign_id?: string | null
          committed_at?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          delivered_at?: string | null
          description: string
          id?: string
          notes?: string | null
          partner_id: string
          quantity?: number | null
          resource_kind: Database["public"]["Enums"]["resource_kind"]
          status?: Database["public"]["Enums"]["resource_status"]
          unit?: string | null
          updated_at?: string
          value_amount?: number | null
        }
        Update: {
          application_id?: string | null
          campaign_id?: string | null
          committed_at?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          delivered_at?: string | null
          description?: string
          id?: string
          notes?: string | null
          partner_id?: string
          quantity?: number | null
          resource_kind?: Database["public"]["Enums"]["resource_kind"]
          status?: Database["public"]["Enums"]["resource_status"]
          unit?: string | null
          updated_at?: string
          value_amount?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "partner_resource_allocations_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_resource_allocations_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_resource_allocations_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners_directory"
            referencedColumns: ["id"]
          },
        ]
      }
      partners: {
        Row: {
          created_at: string
          id: string
          is_visible: boolean
          logo_url: string | null
          name: string
          sort_order: number
          updated_at: string
          website_url: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          is_visible?: boolean
          logo_url?: string | null
          name: string
          sort_order?: number
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          is_visible?: boolean
          logo_url?: string | null
          name?: string
          sort_order?: number
          updated_at?: string
          website_url?: string | null
        }
        Relationships: []
      }
      partners_directory: {
        Row: {
          city: string | null
          coi_declared: boolean
          compliance_score: number | null
          contact_name: string | null
          created_at: string
          created_by: string | null
          csr_partnership_id: string | null
          email: string | null
          experience_years: number | null
          governorate: string | null
          id: string
          kind: Database["public"]["Enums"]["partner_kind"]
          name: string
          notes: string | null
          performance_score: number | null
          phone: string | null
          registration_number: string | null
          retention_rate: number
          specializations: string[]
          tax_number: string | null
          updated_at: string
          verification_status: Database["public"]["Enums"]["verification_status"]
          verified_at: string | null
          verified_by: string | null
          website_url: string | null
        }
        Insert: {
          city?: string | null
          coi_declared?: boolean
          compliance_score?: number | null
          contact_name?: string | null
          created_at?: string
          created_by?: string | null
          csr_partnership_id?: string | null
          email?: string | null
          experience_years?: number | null
          governorate?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["partner_kind"]
          name: string
          notes?: string | null
          performance_score?: number | null
          phone?: string | null
          registration_number?: string | null
          retention_rate?: number
          specializations?: string[]
          tax_number?: string | null
          updated_at?: string
          verification_status?: Database["public"]["Enums"]["verification_status"]
          verified_at?: string | null
          verified_by?: string | null
          website_url?: string | null
        }
        Update: {
          city?: string | null
          coi_declared?: boolean
          compliance_score?: number | null
          contact_name?: string | null
          created_at?: string
          created_by?: string | null
          csr_partnership_id?: string | null
          email?: string | null
          experience_years?: number | null
          governorate?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["partner_kind"]
          name?: string
          notes?: string | null
          performance_score?: number | null
          phone?: string | null
          registration_number?: string | null
          retention_rate?: number
          specializations?: string[]
          tax_number?: string | null
          updated_at?: string
          verification_status?: Database["public"]["Enums"]["verification_status"]
          verified_at?: string | null
          verified_by?: string | null
          website_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "partners_directory_csr_partnership_id_fkey"
            columns: ["csr_partnership_id"]
            isOneToOne: false
            referencedRelation: "csr_partnerships"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          country: string | null
          created_at: string
          display_name: string | null
          id: string
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          country?: string | null
          created_at?: string
          display_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          country?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      programs: {
        Row: {
          category: Database["public"]["Enums"]["campaign_category"]
          code: string
          created_at: string
          currency: string
          description: string | null
          id: string
          is_active: boolean
          max_grant_amount: number | null
          name: string
          sla_days: number
          sort_order: number
          updated_at: string
        }
        Insert: {
          category?: Database["public"]["Enums"]["campaign_category"]
          code: string
          created_at?: string
          currency?: string
          description?: string | null
          id?: string
          is_active?: boolean
          max_grant_amount?: number | null
          name: string
          sla_days?: number
          sort_order?: number
          updated_at?: string
        }
        Update: {
          category?: Database["public"]["Enums"]["campaign_category"]
          code?: string
          created_at?: string
          currency?: string
          description?: string | null
          id?: string
          is_active?: boolean
          max_grant_amount?: number | null
          name?: string
          sla_days?: number
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      success_stories: {
        Row: {
          after_image_url: string | null
          before_image_url: string | null
          body: string | null
          campaign_id: string | null
          city: string | null
          country: string | null
          created_at: string
          created_by: string | null
          id: string
          is_published: boolean
          summary: string
          title: string
          updated_at: string
        }
        Insert: {
          after_image_url?: string | null
          before_image_url?: string | null
          body?: string | null
          campaign_id?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          is_published?: boolean
          summary: string
          title: string
          updated_at?: string
        }
        Update: {
          after_image_url?: string | null
          before_image_url?: string | null
          body?: string | null
          campaign_id?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          is_published?: boolean
          summary?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "success_stories_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      vacancy_allocations: {
        Row: {
          application_id: string
          created_at: string
          created_by: string | null
          id: string
          match_score: number
          reason: string | null
          status: string
          updated_at: string
          vacancy_id: string
        }
        Insert: {
          application_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          match_score?: number
          reason?: string | null
          status?: string
          updated_at?: string
          vacancy_id: string
        }
        Update: {
          application_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          match_score?: number
          reason?: string | null
          status?: string
          updated_at?: string
          vacancy_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vacancy_allocations_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vacancy_allocations_vacancy_id_fkey"
            columns: ["vacancy_id"]
            isOneToOne: false
            referencedRelation: "housing_vacancies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vacancy_allocations_vacancy_id_fkey"
            columns: ["vacancy_id"]
            isOneToOne: false
            referencedRelation: "public_vacancy_feed"
            referencedColumns: ["id"]
          },
        ]
      }
      volunteer_assignments: {
        Row: {
          application_id: string
          created_at: string
          created_by: string | null
          id: string
          notes: string | null
          scheduled_date: string | null
          status: string
          task_role: string
          updated_at: string
          volunteer_id: string
        }
        Insert: {
          application_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          notes?: string | null
          scheduled_date?: string | null
          status?: string
          task_role: string
          updated_at?: string
          volunteer_id: string
        }
        Update: {
          application_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          notes?: string | null
          scheduled_date?: string | null
          status?: string
          task_role?: string
          updated_at?: string
          volunteer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "volunteer_assignments_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "volunteer_assignments_volunteer_id_fkey"
            columns: ["volunteer_id"]
            isOneToOne: false
            referencedRelation: "volunteers"
            referencedColumns: ["id"]
          },
        ]
      }
      volunteers: {
        Row: {
          availability: string | null
          available_days: string[]
          created_at: string
          email: string
          experience_years: number | null
          full_name: string
          governorate: string | null
          id: string
          notes: string | null
          phone: string | null
          profession: string | null
          skill: string
          status: string
          updated_at: string
          user_id: string | null
          weekly_hours: number | null
        }
        Insert: {
          availability?: string | null
          available_days?: string[]
          created_at?: string
          email: string
          experience_years?: number | null
          full_name: string
          governorate?: string | null
          id?: string
          notes?: string | null
          phone?: string | null
          profession?: string | null
          skill: string
          status?: string
          updated_at?: string
          user_id?: string | null
          weekly_hours?: number | null
        }
        Update: {
          availability?: string | null
          available_days?: string[]
          created_at?: string
          email?: string
          experience_years?: number | null
          full_name?: string
          governorate?: string | null
          id?: string
          notes?: string | null
          phone?: string | null
          profession?: string | null
          skill?: string
          status?: string
          updated_at?: string
          user_id?: string | null
          weekly_hours?: number | null
        }
        Relationships: []
      }
    }
    Views: {
      public_donation_feed: {
        Row: {
          amount: number | null
          campaign_id: string | null
          campaign_title: string | null
          created_at: string | null
          currency: string | null
          display_name: string | null
          id: string | null
          message: string | null
        }
        Relationships: [
          {
            foreignKeyName: "donations_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      public_vacancy_feed: {
        Row: {
          area_sqm: number | null
          available_from: string | null
          city: string | null
          created_at: string | null
          currency: string | null
          governorate: string | null
          id: string | null
          monthly_rent: number | null
          offer_type: Database["public"]["Enums"]["vacancy_offer"] | null
          rooms: number | null
          unit_condition: string | null
          unit_type: string | null
        }
        Insert: {
          area_sqm?: number | null
          available_from?: string | null
          city?: string | null
          created_at?: string | null
          currency?: string | null
          governorate?: string | null
          id?: string | null
          monthly_rent?: number | null
          offer_type?: Database["public"]["Enums"]["vacancy_offer"] | null
          rooms?: number | null
          unit_condition?: string | null
          unit_type?: string | null
        }
        Update: {
          area_sqm?: number | null
          available_from?: string | null
          city?: string | null
          created_at?: string | null
          currency?: string | null
          governorate?: string | null
          id?: string | null
          monthly_rent?: number | null
          offer_type?: Database["public"]["Enums"]["vacancy_offer"] | null
          rooms?: number | null
          unit_condition?: string | null
          unit_type?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      housing_need_by_region: {
        Args: never
        Returns: {
          avg_hsi: number
          emergency_cases: number
          families: number
          governorate: string
          top_need: string
          vacancies: number
        }[]
      }
      notify_staff: {
        Args: { _body: string; _link: string; _title: string; _type: string }
        Returns: number
      }
      public_distribution_feed: {
        Args: never
        Returns: {
          allocated: number
          allocation_status: string
          amount: number
          campaign_title: string
          case_band: string
          case_region: string
          case_stage: string
          currency: string
          donated_at: string
          donation_id: string
          donor_label: string
          subprogram: string
        }[]
      }
      public_impact_stats: {
        Args: never
        Returns: {
          approved_cases: number
          beneficiaries: number
          campaigns_active: number
          campaigns_completed: number
          campaigns_goal: number
          campaigns_raised: number
          csr_count: number
          donations_count: number
          donations_total: number
          donors_count: number
          emergency_cases: number
          last_activity_at: string
          vacancies_matched: number
          vacancies_total: number
          volunteers_count: number
        }[]
      }
      public_vacancy_pipeline: {
        Args: never
        Returns: {
          status: string
          units: number
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "reviewer" | "donor" | "beneficiary"
      application_status: "submitted" | "under_review" | "approved" | "rejected"
      campaign_category:
        | "build"
        | "renovation"
        | "rent_sponsorship"
        | "disaster_relief"
        | "islamic_finance"
        | "other"
      campaign_status:
        | "draft"
        | "pending"
        | "approved"
        | "active"
        | "completed"
        | "archived"
      case_stage:
        | "intake"
        | "screening"
        | "field_visit"
        | "cost_estimate"
        | "committee_review"
        | "approved"
        | "funding"
        | "execution"
        | "impact_verification"
        | "closed"
        | "rejected"
        | "on_hold"
      donation_status: "pending" | "succeeded" | "failed" | "refunded"
      hsi_band: "emergency" | "critical" | "high" | "medium" | "low"
      partner_kind:
        | "contractor"
        | "supplier"
        | "engineering_office"
        | "institutional_partner"
        | "csr_company"
      resource_kind: "financial" | "in_kind" | "professional"
      resource_status:
        | "planned"
        | "reserved"
        | "in_progress"
        | "delivered"
        | "verified"
        | "cancelled"
      vacancy_offer:
        | "free"
        | "subsidized"
        | "social_rent"
        | "temporary"
        | "shared"
      vacancy_status: "pending" | "approved" | "matched" | "withdrawn"
      verification_status:
        | "draft"
        | "under_review"
        | "verified"
        | "rejected"
        | "suspended"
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
    Enums: {
      app_role: ["admin", "reviewer", "donor", "beneficiary"],
      application_status: ["submitted", "under_review", "approved", "rejected"],
      campaign_category: [
        "build",
        "renovation",
        "rent_sponsorship",
        "disaster_relief",
        "islamic_finance",
        "other",
      ],
      campaign_status: [
        "draft",
        "pending",
        "approved",
        "active",
        "completed",
        "archived",
      ],
      case_stage: [
        "intake",
        "screening",
        "field_visit",
        "cost_estimate",
        "committee_review",
        "approved",
        "funding",
        "execution",
        "impact_verification",
        "closed",
        "rejected",
        "on_hold",
      ],
      donation_status: ["pending", "succeeded", "failed", "refunded"],
      hsi_band: ["emergency", "critical", "high", "medium", "low"],
      partner_kind: [
        "contractor",
        "supplier",
        "engineering_office",
        "institutional_partner",
        "csr_company",
      ],
      resource_kind: ["financial", "in_kind", "professional"],
      resource_status: [
        "planned",
        "reserved",
        "in_progress",
        "delivered",
        "verified",
        "cancelled",
      ],
      vacancy_offer: [
        "free",
        "subsidized",
        "social_rent",
        "temporary",
        "shared",
      ],
      vacancy_status: ["pending", "approved", "matched", "withdrawn"],
      verification_status: [
        "draft",
        "under_review",
        "verified",
        "rejected",
        "suspended",
      ],
    },
  },
} as const
