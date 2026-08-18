import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { StaffProfile } from "@/types/auth";

/**
 * Validate image file type and size before upload.
 * Allowed: JPG, JPEG, PNG, WEBP. Max size: 5 MB.
 */
export function validateAvatarImage(file: File): { valid: boolean; error: string | null } {
  const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
  const maxSizeInBytes = 5 * 1024 * 1024; // 5 MB

  if (!allowedTypes.includes(file.type.toLowerCase())) {
    return {
      valid: false,
      error: "Invalid image format. Allowed formats: JPG, JPEG, PNG, WEBP.",
    };
  }

  if (file.size > maxSizeInBytes) {
    return {
      valid: false,
      error: "File size exceeds 5 MB. Please select a smaller photo.",
    };
  }

  return { valid: true, error: null };
}

/**
 * Upload a staff profile avatar to Supabase Storage bucket 'staff-avatars'
 * Path structure: staff-avatars/{staff_id}/profile_{timestamp}.{ext}
 * Automatically updates `avatar_url` on `public.staff_profiles`.
 */
export async function uploadStaffAvatar(
  staffId: string,
  file: File
): Promise<{ avatarUrl: string | null; error: Error | null }> {
  if (!isSupabaseConfigured || !staffId || !file) {
    return { avatarUrl: null, error: new Error("Invalid parameters or Supabase unconfigured") };
  }

  const validation = validateAvatarImage(file);
  if (!validation.valid) {
    return { avatarUrl: null, error: new Error(validation.error || "Invalid image file") };
  }

  try {
    const ext = file.name.split(".").pop()?.toLowerCase() || "png";
    const fileName = `profile_${Date.now()}.${ext}`;
    const filePath = `${staffId}/${fileName}`;

    // Upload to 'staff-avatars' storage bucket
    const { error: uploadError } = await supabase.storage
      .from("staff-avatars")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: true,
      });

    if (uploadError) {
      console.error("Supabase Storage upload error:", uploadError);
      return { avatarUrl: null, error: new Error(`Image upload failed: ${uploadError.message}`) };
    }

    // Get public URL
    const { data: publicUrlData } = supabase.storage
      .from("staff-avatars")
      .getPublicUrl(filePath);

    const avatarUrl = publicUrlData.publicUrl;

    // Update avatar_url in database
    const { error: dbError } = await supabase
      .from("staff_profiles")
      .update({
        avatar_url: avatarUrl,
        updated_at: new Date().toISOString(),
      })
      .eq("id", staffId);

    if (dbError) {
      console.error("Database update for avatar_url failed:", dbError);
      return { avatarUrl: null, error: new Error(`Failed to save avatar URL in profile: ${dbError.message}`) };
    }

    return { avatarUrl, error: null };
  } catch (err: any) {
    console.error("Error in uploadStaffAvatar:", err);
    return { avatarUrl: null, error: err || new Error("Failed to upload staff avatar.") };
  }
}

/**
 * Delete a staff profile avatar from Supabase Storage and reset `avatar_url` to null in DB.
 * Does NOT delete the database staff account record.
 */
export async function deleteStaffAvatar(
  staffId: string,
  currentAvatarUrl?: string | null
): Promise<{ success: boolean; error: Error | null }> {
  if (!isSupabaseConfigured || !staffId) {
    return { success: false, error: new Error("Invalid parameters or Supabase unconfigured") };
  }

  try {
    // 1. Remove file(s) from storage bucket
    if (currentAvatarUrl) {
      const urlParts = currentAvatarUrl.split("/staff-avatars/");
      if (urlParts.length > 1) {
        const relativePath = decodeURIComponent(urlParts[1].split("?")[0]);
        await supabase.storage.from("staff-avatars").remove([relativePath]);
      }
    }

    // Also list & clean any remaining files in the staffId directory
    const { data: fileList } = await supabase.storage.from("staff-avatars").list(staffId);
    if (fileList && fileList.length > 0) {
      const pathsToDelete = fileList.map((f) => `${staffId}/${f.name}`);
      await supabase.storage.from("staff-avatars").remove(pathsToDelete);
    }

    // 2. Set avatar_url = null in DB
    const { error: dbError } = await supabase
      .from("staff_profiles")
      .update({
        avatar_url: null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", staffId);

    if (dbError) {
      return { success: false, error: new Error(dbError.message) };
    }

    return { success: true, error: null };
  } catch (err: any) {
    console.error("Error deleting avatar:", err);
    return { success: false, error: err || new Error("Failed to delete staff avatar.") };
  }
}

/**
 * Fetch all staff profiles from Supabase
 */
export async function fetchStaffProfiles(): Promise<StaffProfile[]> {
  if (!isSupabaseConfigured) return [];

  try {
    const { data, error } = await supabase
      .from("staff_profiles")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Error fetching staff profiles:", error);
      return [];
    }

    return (data || []) as StaffProfile[];
  } catch (err) {
    console.error("Failed to fetch staff profiles:", err);
    return [];
  }
}

/**
 * Fetch a single staff profile by ID
 */
export async function fetchStaffProfileById(id: string): Promise<StaffProfile | null> {
  if (!isSupabaseConfigured || !id) return null;

  try {
    const { data, error } = await supabase
      .from("staff_profiles")
      .select("*")
      .eq("id", id)
      .single();

    if (error || !data) {
      console.error("Error fetching staff profile by ID:", error);
      return null;
    }

    return data as StaffProfile;
  } catch (err) {
    console.error("Failed to fetch staff profile by ID:", err);
    return null;
  }
}

/**
 * Public lookup for staff verification page.
 * Strictly returns public, non-sensitive staff fields for a given verification token.
 */
export async function fetchPublicStaffVerification(token: string): Promise<{
  full_name: string;
  role: string;
  avatar_url?: string | null;
  staff_number?: string | null;
  is_active: boolean;
} | null> {
  if (!isSupabaseConfigured || !token) return null;

  try {
    const { data, error } = await supabase
      .from("staff_profiles")
      .select("full_name, role, avatar_url, staff_number, is_active")
      .eq("verification_token", token)
      .single();

    if (error || !data) {
      console.warn("Public verification lookup failed for token:", token, error);
      return null;
    }

    return data as {
      full_name: string;
      role: string;
      avatar_url?: string | null;
      staff_number?: string | null;
      is_active: boolean;
    };
  } catch (err) {
    console.error("Failed to perform public staff verification lookup:", err);
    return null;
  }
}

/**
 * Create a new staff profile
 */
export async function createStaffProfile(
  profile: Omit<StaffProfile, "created_at" | "updated_at">
): Promise<{ data: StaffProfile | null; error: Error | null }> {
  if (!isSupabaseConfigured) {
    return { data: null, error: new Error("Supabase is not configured") };
  }

  try {
    const token =
      profile.verification_token ||
      (typeof window !== "undefined" && window.crypto?.randomUUID
        ? window.crypto.randomUUID().replace(/-/g, "")
        : Math.random().toString(36).substring(2) + Date.now().toString(36));

    const staffNumber = profile.staff_number || `SSX-${Math.floor(10000 + Math.random() * 90000)}`;

    const { data, error } = await supabase
      .from("staff_profiles")
      .insert([
        {
          id: profile.id,
          full_name: profile.full_name,
          role: profile.role,
          phone: profile.phone || null,
          cnic: profile.cnic || null,
          email: profile.email || null,
          avatar_url: profile.avatar_url || null,
          staff_number: staffNumber,
          verification_token: token,
          is_active: profile.is_active !== undefined ? profile.is_active : true,
        },
      ])
      .select()
      .single();

    if (error) {
      return { data: null, error: new Error(error.message) };
    }

    return { data: data as StaffProfile, error: null };
  } catch (err: any) {
    return { data: null, error: err || new Error("Failed to create staff profile") };
  }
}

/**
 * Update an existing staff profile
 */
export async function updateStaffProfile(
  id: string,
  updates: Partial<StaffProfile>
): Promise<{ success: boolean; error: Error | null }> {
  if (!isSupabaseConfigured || !id) {
    return { success: false, error: new Error("Invalid parameters or Supabase unconfigured") };
  }

  try {
    const { error } = await supabase
      .from("staff_profiles")
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) {
      return { success: false, error: new Error(error.message) };
    }

    return { success: true, error: null };
  } catch (err: any) {
    return { success: false, error: err || new Error("Failed to update staff profile") };
  }
}

/**
 * Toggle staff active/inactive status
 */
export async function toggleStaffActiveStatus(
  id: string,
  isActive: boolean
): Promise<{ success: boolean; error: Error | null }> {
  return updateStaffProfile(id, { is_active: isActive });
}
