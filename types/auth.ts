import { User } from "@supabase/supabase-js";

export type StaffRole = "admin" | "reception" | "kitchen";

export interface StaffProfile {
  id: string;
  full_name: string;
  role: StaffRole;
  phone?: string | null;
  cnic?: string | null;
  email?: string | null;
  avatar_url?: string | null;
  staff_number?: string | null;
  verification_token?: string | null;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export type AttendanceStatus = "present" | "absent";

export interface StaffAttendance {
  id?: string;
  staff_id: string;
  attendance_date: string;
  status: AttendanceStatus;
  created_at?: string;
  updated_at?: string;
  staff_profiles?: Partial<StaffProfile>;
}

export interface AuthContextType {
  user: User | null;
  staffProfile: StaffProfile | null;
  loading: boolean;
  signIn: (email: string, pass: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
}

