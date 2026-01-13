export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      notes: {
        Row: {
          id: string
          title: string
          content: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title?: string
          content?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          content?: Json
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      note_versions: {
        Row: {
          id: string
          note_id: string
          title: string
          content: Json
          version: number
          created_at: string
        }
        Insert: {
          id?: string
          note_id: string
          title: string
          content: Json
          version: number
          created_at?: string
        }
        Update: {
          id?: string
          note_id?: string
          title?: string
          content?: Json
          version?: number
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "note_versions_note_id_fkey"
            columns: ["note_id"]
            referencedRelation: "notes"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Views: {}
    Functions: {}
    Enums: {}
  }
}

export type Note = Database["public"]["Tables"]["notes"]["Row"]
export type NoteVersion = Database["public"]["Tables"]["note_versions"]["Row"]
