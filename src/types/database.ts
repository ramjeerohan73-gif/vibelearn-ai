import type { SchoolRole } from './auth'

type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: {
      schools: {
        Row: { id: string; name: string; created_at: string }
        Insert: { id?: string; name: string; created_at?: string }
        Update: { id?: string; name?: string; created_at?: string }
      }
      campuses: {
        Row: { id: string; school_id: string; name: string; created_at: string }
        Insert: { id?: string; school_id: string; name: string; created_at?: string }
        Update: { id?: string; school_id?: string; name?: string; created_at?: string }
      }
      classes: {
        Row: { id: string; school_id: string; campus_id: string; name: string; created_at: string }
        Insert: { id?: string; school_id: string; campus_id: string; name: string; created_at?: string }
        Update: { id?: string; school_id?: string; campus_id?: string; name?: string; created_at?: string }
      }
      users: {
        Row: {
          id: string
          firebase_uid: string
          email: string
          role: SchoolRole
          school_id: string | null
          campus_id: string | null
          class_id: string | null
          school_name: string | null
          campus: string | null
          class_name: string | null
          created_at: string
        }
        Insert: {
          id?: string
          firebase_uid: string
          email: string
          role: SchoolRole
          school_id?: string | null
          campus_id?: string | null
          class_id?: string | null
          school_name?: string | null
          campus?: string | null
          class_name?: string | null
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['users']['Insert']>
      }
      teacher_assignments: {
        Row: { id: string; teacher_id: string; class_id: string | null; campus_id: string | null; class_name: string; campus: string; created_at: string }
        Insert: { id?: string; teacher_id: string; class_id?: string | null; campus_id?: string | null; class_name: string; campus: string; created_at?: string }
        Update: Partial<Database['public']['Tables']['teacher_assignments']['Insert']>
      }
      student_activity: {
        Row: { id: string; student_id: string; class_id: string | null; campus_id: string | null; subject: string; topic: string; activity_type: string; score: number | null; time_spent: number | null; last_active: string; created_at: string; metadata: Json | null }
        Insert: { id?: string; student_id: string; class_id?: string | null; campus_id?: string | null; subject: string; topic: string; activity_type: string; score?: number | null; time_spent?: number | null; last_active?: string; created_at?: string; metadata?: Json | null }
        Update: Partial<Database['public']['Tables']['student_activity']['Insert']>
      }
      teacher_activity: {
        Row: { id: string; teacher_id: string; class_id: string | null; campus_id: string | null; activity_type: string; description: string; created_at: string }
        Insert: { id?: string; teacher_id: string; class_id?: string | null; campus_id?: string | null; activity_type: string; description: string; created_at?: string }
        Update: Partial<Database['public']['Tables']['teacher_activity']['Insert']>
      }
      conversation_memory: {
        Row: { id: string; user_id: string | null; question: string; answer: string; language: string; personality: string; search_text: string; embedding: number[] | null; created_at: string }
        Insert: { id?: string; user_id?: string | null; question: string; answer: string; language: string; personality: string; search_text: string; embedding?: number[] | null; created_at?: string }
        Update: Partial<Database['public']['Tables']['conversation_memory']['Insert']>
      }
      notebook_entries: {
        Row: { id: string; user_id: string; title: string; content: string; source_conversation_id: string | null; created_at: string }
        Insert: { id?: string; user_id: string; title: string; content: string; source_conversation_id?: string | null; created_at?: string }
        Update: Partial<Database['public']['Tables']['notebook_entries']['Insert']>
      }
    }
  }
}
