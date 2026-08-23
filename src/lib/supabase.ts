import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env["VITE_SUPABASE_URL"] as string;
const supabasePublishableKey = import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] as string;

export type Database = {
  public: {
    Tables: {
      eligibility_profiles: {
        Row: {
          user_id: string;
          nationality: string | null;
          location: string | null;
          age: number | null;
          ethnicity: string | null;
          has_incident: string | null;
          status: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          nationality?: string | null;
          location?: string | null;
          age?: number | null;
          ethnicity?: string | null;
          has_incident?: string | null;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["eligibility_profiles"]["Insert"]>;
        Relationships: [];
      };
      persecution_incidents: {
        Row: {
          id: number;
          user_id: string;
          when_text: string | null;
          where_province: string | null;
          where_city: string | null;
          narrative: string | null;
          involved: string[];
          grounds: string[];
          impacts: string[];
          evidence: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: number;
          user_id: string;
          when_text?: string | null;
          where_province?: string | null;
          where_city?: string | null;
          narrative?: string | null;
          involved?: string[];
          grounds?: string[];
          impacts?: string[];
          evidence?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["persecution_incidents"]["Insert"]>;
        Relationships: [];
      };
      resources: {
        Row: {
          id: number;
          slug: string;
          title: string;
          stage: string;
          summary: string;
          read_minutes: number;
          source_type: string;
          official_links: Array<{ label: string; url: string }>;
          last_reviewed_at: string;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: number;
          slug: string;
          title: string;
          stage: string;
          summary?: string;
          read_minutes?: number;
          source_type?: string;
          official_links?: Array<{ label: string; url: string }>;
          last_reviewed_at?: string;
          sort_order?: number;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["resources"]["Insert"]>;
        Relationships: [];
      };
      resource_sections: {
        Row: {
          id: number;
          resource_id: number;
          title: string;
          body: string;
          sort_order: number;
        };
        Insert: {
          id?: number;
          resource_id: number;
          title: string;
          body?: string;
          sort_order?: number;
        };
        Update: Partial<Database["public"]["Tables"]["resource_sections"]["Insert"]>;
        Relationships: [];
      };
      resource_tasks: {
        Row: { id: number; resource_id: number; label: string; sort_order: number };
        Insert: {
          id?: number;
          resource_id: number;
          label: string;
          sort_order?: number;
        };
        Update: Partial<Database["public"]["Tables"]["resource_tasks"]["Insert"]>;
        Relationships: [];
      };
      user_resource_progress: {
        Row: {
          user_id: string;
          resource_id: number;
          completed_at: string;
        };
        Insert: { user_id: string; resource_id: number; completed_at?: string };
        Update: Partial<Database["public"]["Tables"]["user_resource_progress"]["Insert"]>;
        Relationships: [];
      };
      user_task_progress: {
        Row: {
          id: number;
          user_id: string;
          task_id: number;
          completed_at: string;
        };
        Insert: { id?: number; user_id: string; task_id: number; completed_at?: string };
        Update: Partial<Database["public"]["Tables"]["user_task_progress"]["Insert"]>;
        Relationships: [];
      };
      stories: {
        Row: {
          id: number;
          user_id: string;
          title: string;
          story_types: string[];
          body: string;
          time_period: string | null;
          began_text: string | null;
          ended_text: string | null;
          origin_province: string | null;
          origin_city: string | null;
          traveled_abroad: boolean | null;
          destination_country: string | null;
          destination_place: string | null;
          turning_point: string | null;
          current_situation: string | null;
          situation_rating: string | null;
          author_display: string;
          author_other_name: string | null;
          contact_allowed: boolean;
          visibility: string;
          status: string;
          published_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: number;
          user_id: string;
          title?: string;
          story_types?: string[];
          body?: string;
          time_period?: string | null;
          began_text?: string | null;
          ended_text?: string | null;
          origin_province?: string | null;
          origin_city?: string | null;
          traveled_abroad?: boolean | null;
          destination_country?: string | null;
          destination_place?: string | null;
          turning_point?: string | null;
          current_situation?: string | null;
          situation_rating?: string | null;
          author_display?: string;
          author_other_name?: string | null;
          contact_allowed?: boolean;
          visibility?: string;
          status?: string;
          published_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["stories"]["Insert"]>;
        Relationships: [];
      };
      story_media: {
        Row: {
          id: number;
          story_id: number;
          user_id: string;
          kind: string;
          url: string;
          caption: string | null;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: number;
          story_id: number;
          user_id: string;
          kind?: string;
          url: string;
          caption?: string | null;
          sort_order?: number;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["story_media"]["Insert"]>;
        Relationships: [];
      };
      incident_reports: {
        Row: {
          id: number;
          user_id: string;
          on_behalf: string | null;
          affected_description: string | null;
          when_known: string | null;
          when_text: string | null;
          province: string | null;
          city: string | null;
          place_type: string | null;
          narrative: string | null;
          involved: string[];
          motivation: string[];
          motivation_detail: string | null;
          impacts: string[];
          aftermath: string | null;
          evidence: string[];
          evidence_note: string | null;
          status: string;
          submitted_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: number;
          user_id: string;
          on_behalf?: string | null;
          affected_description?: string | null;
          when_known?: string | null;
          when_text?: string | null;
          province?: string | null;
          city?: string | null;
          place_type?: string | null;
          narrative?: string | null;
          involved?: string[];
          motivation?: string[];
          motivation_detail?: string | null;
          impacts?: string[];
          aftermath?: string | null;
          evidence?: string[];
          evidence_note?: string | null;
          status?: string;
          submitted_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["incident_reports"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

let client: SupabaseClient<Database> | null = null;

export function getSupabase(): SupabaseClient<Database> {
  if (typeof window === "undefined") {
    throw new Error("Supabase client is browser-only");
  }
  if (!client) {
    client = createClient<Database>(supabaseUrl, supabasePublishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return client;
}

export type AppUser = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
};

export function toAppUser(user: {
  id: string;
  email?: string | null;
  user_metadata?: Record<string, unknown>;
}): AppUser {
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  return {
    id: user.id,
    email: user.email ?? "",
    firstName: (meta["first_name"] as string) ?? "",
    lastName: (meta["last_name"] as string) ?? "",
  };
}
