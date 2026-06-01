// AUTO-GENERATED — non modificare manualmente.
// Rigenera con: npm run gen:types
// Poi ri-aggiungi l'alias Difficolta in fondo al file.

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
      character_errors: {
        Row: {
          character_id: string
          id: string
          user_id: string
          volte_errato: number
          volte_visto: number
        }
        Insert: {
          character_id: string
          id?: string
          user_id: string
          volte_errato?: number
          volte_visto?: number
        }
        Update: {
          character_id?: string
          id?: string
          user_id?: string
          volte_errato?: number
          volte_visto?: number
        }
        Relationships: [
          {
            foreignKeyName: "character_errors_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "character_errors_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      characters: {
        Row: {
          attivo: boolean
          difficolta: Database["public"]["Enums"]["difficolta"]
          franchise_id: string
          id: string
          immagine_url: string
          nome_it: string
          nome_originale: string | null
          numero_ordine: number | null
          tipo: string | null
        }
        Insert: {
          attivo?: boolean
          difficolta?: Database["public"]["Enums"]["difficolta"]
          franchise_id: string
          id?: string
          immagine_url: string
          nome_it: string
          nome_originale?: string | null
          numero_ordine?: number | null
          tipo?: string | null
        }
        Update: {
          attivo?: boolean
          difficolta?: Database["public"]["Enums"]["difficolta"]
          franchise_id?: string
          id?: string
          immagine_url?: string
          nome_it?: string
          nome_originale?: string | null
          numero_ordine?: number | null
          tipo?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "characters_franchise_id_fkey"
            columns: ["franchise_id"]
            isOneToOne: false
            referencedRelation: "franchises"
            referencedColumns: ["id"]
          },
        ]
      }
      franchises: {
        Row: {
          attivo: boolean
          created_at: string
          descrizione: string | null
          id: string
          immagine_url: string | null
          nome: string
          slug: string
        }
        Insert: {
          attivo?: boolean
          created_at?: string
          descrizione?: string | null
          id?: string
          immagine_url?: string | null
          nome: string
          slug: string
        }
        Update: {
          attivo?: boolean
          created_at?: string
          descrizione?: string | null
          id?: string
          immagine_url?: string | null
          nome?: string
          slug?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_id: string
          created_at: string
          id: string
          nickname: string
        }
        Insert: {
          avatar_id: string
          created_at?: string
          id: string
          nickname: string
        }
        Update: {
          avatar_id?: string
          created_at?: string
          id?: string
          nickname?: string
        }
        Relationships: []
      }
      quiz_attempts: {
        Row: {
          corrette: number
          created_at: string
          difficolta: Database["public"]["Enums"]["difficolta"]
          domande: number
          franchise_id: string
          id: string
          punteggio: number
          user_id: string
        }
        Insert: {
          corrette: number
          created_at?: string
          difficolta: Database["public"]["Enums"]["difficolta"]
          domande: number
          franchise_id: string
          id: string
          punteggio: number
          user_id: string
        }
        Update: {
          corrette?: number
          created_at?: string
          difficolta?: Database["public"]["Enums"]["difficolta"]
          domande?: number
          franchise_id?: string
          id?: string
          punteggio?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_attempts_franchise_id_fkey"
            columns: ["franchise_id"]
            isOneToOne: false
            referencedRelation: "franchises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quiz_attempts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_stats: {
        Row: {
          difficolta: Database["public"]["Enums"]["difficolta"]
          domande_totali: number
          franchise_id: string
          id: string
          partite_giocate: number
          record_punteggio: number
          risposte_corrette: number
          updated_at: string
          user_id: string
        }
        Insert: {
          difficolta: Database["public"]["Enums"]["difficolta"]
          domande_totali?: number
          franchise_id: string
          id?: string
          partite_giocate?: number
          record_punteggio?: number
          risposte_corrette?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          difficolta?: Database["public"]["Enums"]["difficolta"]
          domande_totali?: number
          franchise_id?: string
          id?: string
          partite_giocate?: number
          record_punteggio?: number
          risposte_corrette?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_stats_franchise_id_fkey"
            columns: ["franchise_id"]
            isOneToOne: false
            referencedRelation: "franchises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_stats_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      salva_partita: {
        Args: {
          p_attempt_id: string
          p_difficolta: Database["public"]["Enums"]["difficolta"]
          p_franchise_id: string
          p_risposte: Json
        }
        Returns: {
          difficolta: Database["public"]["Enums"]["difficolta"]
          domande_totali: number
          franchise_id: string
          id: string
          partite_giocate: number
          record_punteggio: number
          risposte_corrette: number
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "user_stats"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      top_errori_utente: {
        Args: { p_limit?: number }
        Returns: {
          character_id: string
          nome_it: string
          volte_errato: number
          volte_visto: number
        }[]
      }
    }
    Enums: {
      difficolta: "facile" | "medio" | "difficile" | "estremo"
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
      difficolta: ["facile", "medio", "difficile", "estremo"],
    },
  },
} as const

// Alias per compatibilità con il resto del codebase
export type Difficolta = Database["public"]["Enums"]["difficolta"]
