export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export type Database = {
  public: {
    Tables: {
      organizations: {
        Row: {
          id: string;
          name: string;
          type: "hospital" | "asc" | "clinic" | null;
          settings: Json | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          name: string;
          type?: "hospital" | "asc" | "clinic" | null;
          settings?: Json | null;
          created_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["organizations"]["Insert"]>;
      };
      users: {
        Row: {
          id: string;
          org_id: string | null;
          role: "physician" | "nurse" | "admin" | "tech" | null;
          email: string | null;
          specialty: string | null;
          created_at: string | null;
        };
        Insert: {
          id: string;
          org_id?: string | null;
          role?: "physician" | "nurse" | "admin" | "tech" | null;
          email?: string | null;
          specialty?: string | null;
          created_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["users"]["Insert"]>;
      };
      patients: {
        Row: {
          id: string;
          org_id: string | null;
          mrn: string;
          full_name: string;
          dob: string | null;
          gender: string | null;
          address: string | null;
          phone: string | null;
          allergies: string[] | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          org_id?: string | null;
          mrn: string;
          full_name: string;
          dob?: string | null;
          gender?: string | null;
          address?: string | null;
          phone?: string | null;
          allergies?: string[] | null;
          created_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["patients"]["Insert"]>;
      };
      templates: {
        Row: {
          id: string;
          org_id: string | null;
          name: string;
          specialty: string;
          fields_json: Json;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          org_id?: string | null;
          name: string;
          specialty: string;
          fields_json?: Json;
          created_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["templates"]["Insert"]>;
      };
      procedures: {
        Row: {
          id: string;
          org_id: string | null;
          patient_id: string | null;
          user_id: string | null;
          template_id: string | null;
          specialty: string;
          status: string;
          title: string | null;
          fields_json: Json | null;
          started_at: string | null;
          completed_at: string | null;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          org_id?: string | null;
          patient_id?: string | null;
          user_id?: string | null;
          template_id?: string | null;
          specialty: string;
          status?: string;
          title?: string | null;
          fields_json?: Json | null;
          started_at?: string | null;
          completed_at?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["procedures"]["Insert"]>;
      };
      procedure_images: {
        Row: {
          id: string;
          procedure_id: string | null;
          storage_url: string;
          annotation_json: Json | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          procedure_id?: string | null;
          storage_url: string;
          annotation_json?: Json | null;
          created_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["procedure_images"]["Insert"]>;
      };
      reports: {
        Row: {
          id: string;
          procedure_id: string | null;
          pdf_url: string | null;
          report_json: Json | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          procedure_id?: string | null;
          pdf_url?: string | null;
          report_json?: Json | null;
          created_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["reports"]["Insert"]>;
      };
      billing_codes: {
        Row: {
          id: string;
          procedure_id: string | null;
          cpt_code: string | null;
          icd_code: string | null;
          description: string | null;
          confidence: number | null;
        };
        Insert: {
          id?: string;
          procedure_id?: string | null;
          cpt_code?: string | null;
          icd_code?: string | null;
          description?: string | null;
          confidence?: number | null;
        };
        Update: Partial<Database["public"]["Tables"]["billing_codes"]["Insert"]>;
      };
      quality_metrics: {
        Row: {
          id: string;
          procedure_id: string | null;
          score: number | null;
          grade: string | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          procedure_id?: string | null;
          score?: number | null;
          grade?: string | null;
          created_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["quality_metrics"]["Insert"]>;
      };
      medications: {
        Row: {
          id: string;
          procedure_id: string | null;
          name: string;
          dosage: string | null;
          administered_at: string | null;
        };
        Insert: {
          id?: string;
          procedure_id?: string | null;
          name: string;
          dosage?: string | null;
          administered_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["medications"]["Insert"]>;
      };
      consents: {
        Row: {
          id: string;
          patient_id: string | null;
          pdf_url: string | null;
          status: string | null;
          signed_at: string | null;
        };
        Insert: {
          id?: string;
          patient_id?: string | null;
          pdf_url?: string | null;
          status?: string | null;
          signed_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["consents"]["Insert"]>;
      };
      compliance_records: {
        Row: {
          id: string;
          org_id: string | null;
          report_type: string;
          status: string | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          org_id?: string | null;
          report_type: string;
          status?: string | null;
          created_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["compliance_records"]["Insert"]>;
      };
      schedules: {
        Row: {
          id: string;
          org_id: string | null;
          patient_id: string | null;
          procedure_name: string;
          room: string | null;
          scheduled_at: string | null;
          status: string | null;
        };
        Insert: {
          id?: string;
          org_id?: string | null;
          patient_id?: string | null;
          procedure_name: string;
          room?: string | null;
          scheduled_at?: string | null;
          status?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["schedules"]["Insert"]>;
      };
      audit_logs: {
        Row: {
          id: string;
          user_id: string | null;
          action: string;
          table_name: string | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          action: string;
          table_name?: string | null;
          created_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["audit_logs"]["Insert"]>;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
