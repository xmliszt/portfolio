export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  portfolio: {
    Tables: {
      bgms: {
        Row: {
          artist: string
          external_url: string
          id: string
          title: string
        }
        Insert: {
          artist: string
          external_url: string
          id: string
          title: string
        }
        Update: {
          artist?: string
          external_url?: string
          id?: string
          title?: string
        }
        Relationships: []
      }
      hobby_item_groups: {
        Row: {
          created_at: string
          hobby_slug: string
          id: number
          item_kind: string
          slug: string
          sort_order: number
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          hobby_slug: string
          id?: number
          item_kind: string
          slug: string
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          hobby_slug?: string
          id?: number
          item_kind?: string
          slug?: string
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      hobby_items: {
        Row: {
          created_at: string
          creator: string | null
          external_url: string
          group_id: number
          id: number
          image_url: string
          sort_order: number
          subtitle: string | null
          title: string
          updated_at: string
          year: number | null
        }
        Insert: {
          created_at?: string
          creator?: string | null
          external_url: string
          group_id: number
          id?: number
          image_url: string
          sort_order?: number
          subtitle?: string | null
          title: string
          updated_at?: string
          year?: number | null
        }
        Update: {
          created_at?: string
          creator?: string | null
          external_url?: string
          group_id?: number
          id?: number
          image_url?: string
          sort_order?: number
          subtitle?: string | null
          title?: string
          updated_at?: string
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "hobby_items_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "hobby_item_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      post_revisions: {
        Row: {
          created_at: string
          document: Json
          id: string
          post_id: string
          schema_version: number
        }
        Insert: {
          created_at?: string
          document: Json
          id?: string
          post_id: string
          schema_version: number
        }
        Update: {
          created_at?: string
          document?: Json
          id?: string
          post_id?: string
          schema_version?: number
        }
        Relationships: [
          {
            foreignKeyName: "post_revisions_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      post_views: {
        Row: {
          slug: string
          view: number
        }
        Insert: {
          slug: string
          view?: number
        }
        Update: {
          slug?: string
          view?: number
        }
        Relationships: []
      }
      posts: {
        Row: {
          created_at: string
          draft_revision_id: string | null
          id: string
          is_legacy: boolean
          published_revision_id: string | null
          slug: string
        }
        Insert: {
          created_at?: string
          draft_revision_id?: string | null
          id?: string
          is_legacy?: boolean
          published_revision_id?: string | null
          slug: string
        }
        Update: {
          created_at?: string
          draft_revision_id?: string | null
          id?: string
          is_legacy?: boolean
          published_revision_id?: string | null
          slug?: string
        }
        Relationships: [
          {
            foreignKeyName: "posts_id_draft_revision_id_fkey"
            columns: ["id", "draft_revision_id"]
            isOneToOne: false
            referencedRelation: "post_revisions"
            referencedColumns: ["post_id", "id"]
          },
          {
            foreignKeyName: "posts_id_published_revision_id_fkey"
            columns: ["id", "published_revision_id"]
            isOneToOne: false
            referencedRelation: "post_revisions"
            referencedColumns: ["post_id", "id"]
          },
        ]
      }
      ratings: {
        Row: {
          comment: string | null
          id: string
          negative_rating: number | null
          positive_rating: number | null
        }
        Insert: {
          comment?: string | null
          id: string
          negative_rating?: number | null
          positive_rating?: number | null
        }
        Update: {
          comment?: string | null
          id?: string
          negative_rating?: number | null
          positive_rating?: number | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      list_photo_names: {
        Args: never
        Returns: {
          id: string
          name: string
        }[]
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
  portfolio: {
    Enums: {},
  },
} as const

