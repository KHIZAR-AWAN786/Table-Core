import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { full_name, email, password, role, phone, cnic } = body;

    if (!full_name || !email || !role) {
      return NextResponse.json(
        { error: "Full name, email, and role are required." },
        { status: 400 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

    // Check if SUPABASE_SERVICE_ROLE_KEY is available
    if (!supabaseUrl || !serviceRoleKey) {
      return NextResponse.json(
        {
          error: "SUPABASE_SERVICE_ROLE_KEY is not configured in .env.local on the server.",
          needsManualAuth: true,
        },
        { status: 400 }
      );
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    // 1. Create user in Supabase Auth via Admin API
    const { data: authData, error: authError } = await adminClient.auth.admin.createUser({
      email,
      password: password || "StaffPass123!", // default initial password if omitted
      email_confirm: true,
      user_metadata: { full_name, role },
    });

    if (authError || !authData?.user) {
      return NextResponse.json(
        { error: authError?.message || "Failed to create Supabase auth user." },
        { status: 400 }
      );
    }

    const userId = authData.user.id;

    // Generate unique verification token
    const token = crypto.randomUUID ? crypto.randomUUID().replace(/-/g, "") : Math.random().toString(36).substring(2) + Date.now().toString(36);

    // Generate staff number e.g. SSX-00005
    const { count } = await adminClient.from("staff_profiles").select("*", { count: "exact", head: true });
    const nextNum = (count || 0) + 1;
    const staffNumber = `SSX-${String(nextNum).padStart(5, "0")}`;

    // 2. Insert into public.staff_profiles
    const { data: profileData, error: profileError } = await adminClient
      .from("staff_profiles")
      .upsert([
        {
          id: userId,
          full_name,
          role,
          email,
          phone: phone || null,
          cnic: cnic || null,
          staff_number: staffNumber,
          verification_token: token,
          is_active: true,
        },
      ])
      .select()
      .single();

    if (profileError) {
      console.error("Profile creation error:", profileError);
      return NextResponse.json(
        {
          error: `Auth user created (${email}), but profile creation failed: ${profileError.message}`,
          userId,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Staff member and authentication account created successfully.",
      user: authData.user,
      profile: profileData,
    });
  } catch (err: any) {
    console.error("API error creating staff:", err);
    return NextResponse.json(
      { error: err?.message || "Server error while creating staff account." },
      { status: 500 }
    );
  }
}
