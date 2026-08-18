import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { StaffAttendance, AttendanceStatus } from "@/types/auth";

/**
 * Get formatted YYYY-MM-DD date string for local time
 */
export function getFormattedTodayDate(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Fetch attendance records for a specific date (YYYY-MM-DD)
 */
export async function fetchAttendanceByDate(dateStr: string): Promise<StaffAttendance[]> {
  if (!isSupabaseConfigured) return [];

  try {
    const { data, error } = await supabase
      .from("staff_attendance")
      .select("*")
      .eq("attendance_date", dateStr);

    if (error) {
      console.error("Error fetching attendance by date:", error);
      return [];
    }

    return (data || []) as StaffAttendance[];
  } catch (err) {
    console.error("Failed to fetch attendance by date:", err);
    return [];
  }
}

/**
 * Fetch attendance records for a specific month and year
 */
export async function fetchAttendanceByMonth(
  year: number,
  month: number // 1-indexed (1 = January, 12 = December)
): Promise<StaffAttendance[]> {
  if (!isSupabaseConfigured) return [];

  try {
    const startDate = `${year}-${String(month).padStart(2, "0")}-01`;
    // Calculate last day of month
    const lastDay = new Date(year, month, 0).getDate();
    const endDate = `${year}-${String(month).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;

    const { data, error } = await supabase
      .from("staff_attendance")
      .select("*")
      .gte("attendance_date", startDate)
      .lte("attendance_date", endDate);

    if (error) {
      console.error("Error fetching attendance by month:", error);
      return [];
    }

    return (data || []) as StaffAttendance[];
  } catch (err) {
    console.error("Failed to fetch attendance by month:", err);
    return [];
  }
}

/**
 * Fetch all attendance records for a specific staff member
 */
export async function fetchAttendanceByStaff(staffId: string): Promise<StaffAttendance[]> {
  if (!isSupabaseConfigured || !staffId) return [];

  try {
    const { data, error } = await supabase
      .from("staff_attendance")
      .select("*")
      .eq("staff_id", staffId)
      .order("attendance_date", { ascending: false });

    if (error) {
      console.error("Error fetching attendance by staff:", error);
      return [];
    }

    return (data || []) as StaffAttendance[];
  } catch (err) {
    console.error("Failed to fetch attendance by staff:", err);
    return [];
  }
}

/**
 * Mark or Update attendance for a staff member on a specific date (UPSERT logic)
 */
export async function markStaffAttendance(
  staffId: string,
  dateStr: string,
  status: AttendanceStatus
): Promise<{ success: boolean; error: Error | null }> {
  if (!isSupabaseConfigured || !staffId || !dateStr) {
    return { success: false, error: new Error("Invalid parameters or Supabase unconfigured") };
  }

  try {
    const { error } = await supabase
      .from("staff_attendance")
      .upsert(
        {
          staff_id: staffId,
          attendance_date: dateStr,
          status,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: "staff_id,attendance_date",
        }
      );

    if (error) {
      console.error("Error upserting attendance:", error);
      return { success: false, error: new Error(error.message) };
    }

    return { success: true, error: null };
  } catch (err: any) {
    console.error("Failed to mark attendance:", err);
    return { success: false, error: err || new Error("Failed to mark attendance") };
  }
}
