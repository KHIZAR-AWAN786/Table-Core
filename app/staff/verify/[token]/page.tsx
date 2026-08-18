"use client";

import React, { useEffect, useState } from "react";
import { useParams, usePathname } from "next/navigation";
import { fetchPublicStaffVerification } from "@/lib/staff";
import StaffAvatar from "@/components/StaffAvatar";
import { CheckCircle2, AlertTriangle, XCircle, Utensils, ShieldCheck } from "lucide-react";

interface PublicStaffVerificationData {
  full_name: string;
  role: string;
  avatar_url?: string | null;
  staff_number?: string | null;
  is_active: boolean;
}

export default function StaffVerificationPage() {
  const params = useParams();
  const pathname = usePathname();

  // Extract token from params or pathname URL
  const token = (params?.token as string) || pathname?.split("/").pop() || "";

  const [staff, setStaff] = useState<PublicStaffVerificationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      setError(true);
      return;
    }

    const loadVerification = async () => {
      setLoading(true);
      try {
        const data = await fetchPublicStaffVerification(token);
        if (!data) {
          setError(true);
        } else {
          setStaff(data);
          setError(false);
        }
      } catch (err) {
        console.error("Verification lookup error:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    loadVerification();
  }, [token]);

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 font-sans flex flex-col justify-between items-center p-4 sm:p-6">
      {/* Top Branding Header */}
      <header className="w-full max-w-md pt-4 pb-2 text-center space-y-2">
        <div className="inline-flex items-center gap-2 bg-stone-900 border border-stone-800 px-4 py-2 rounded-2xl shadow-lg">
          <div className="w-7 h-7 bg-[#B32B20] text-amber-300 rounded-xl flex items-center justify-center border border-red-800 shrink-0 font-bold">
            <Utensils className="w-3.5 h-3.5" />
          </div>
          <span className="font-black text-sm text-white uppercase tracking-wider">
            TABLECORE
          </span>
        </div>
        <p className="text-[10px] text-stone-500 font-bold uppercase tracking-widest">
          Official Personnel Verification System
        </p>
      </header>

      {/* Main Verification Card */}
      <main className="w-full max-w-md my-auto py-4">
        {loading ? (
          <div className="bg-stone-900 border border-stone-800 rounded-3xl p-12 text-center shadow-2xl space-y-3">
            <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs font-black uppercase text-stone-400 tracking-wider">
              Verifying Staff Credentials...
            </p>
          </div>
        ) : error || !staff ? (
          /* SCENARIO 3: INVALID QR / TOKEN NOT FOUND */
          <div className="bg-stone-900 border border-red-900/60 rounded-3xl p-8 sm:p-10 text-center shadow-2xl space-y-6">
            <div className="w-20 h-20 bg-red-950/80 text-red-500 rounded-3xl flex items-center justify-center mx-auto border-2 border-red-800 shadow-xl">
              <XCircle className="w-10 h-10" />
            </div>

            <div className="space-y-2">
              <span className="text-[11px] font-black text-red-400 uppercase tracking-widest block">
                VERIFICATION ERROR
              </span>
              <h1 className="text-2xl font-black text-white uppercase tracking-wider">
                STAFF NOT VERIFIED
              </h1>
              <p className="text-xs text-stone-400 max-w-xs mx-auto font-medium pt-1">
                This staff verification code is invalid or no longer exists.
              </p>
            </div>

            <div className="bg-stone-950 p-3.5 rounded-2xl border border-stone-800 text-[11px] text-stone-500 font-medium">
              If you believe this is an error, please ask the employee to present an updated QR code or contact management.
            </div>
          </div>
        ) : staff.is_active === false ? (
          /* SCENARIO 2: INACTIVE STAFF */
          <div className="bg-stone-900 border border-amber-900/60 rounded-3xl p-8 sm:p-10 text-center shadow-2xl space-y-6">
            <div className="w-20 h-20 bg-amber-950/80 text-amber-400 rounded-3xl flex items-center justify-center mx-auto border-2 border-amber-700 shadow-xl">
              <AlertTriangle className="w-10 h-10" />
            </div>

            <div className="space-y-2">
              <span className="text-[11px] font-black text-amber-400 uppercase tracking-widest block">
                STATUS: INACTIVE
              </span>
              <h1 className="text-2xl font-black text-amber-300 uppercase tracking-wider">
                STAFF INACTIVE
              </h1>
              <p className="text-xs text-stone-300 max-w-xs mx-auto font-medium pt-1">
                This staff member is registered but is currently inactive.
              </p>
            </div>

            {/* Photo & Details */}
            <div className="bg-stone-950/90 rounded-2xl p-5 border border-stone-800 space-y-3">
              <StaffAvatar
                name={staff.full_name}
                avatarUrl={staff.avatar_url}
                role={staff.role}
                size="xl"
                className="w-24 h-24 mx-auto border-2 border-amber-500/50 shadow-lg"
              />

              <div>
                <h2 className="text-lg font-black text-white uppercase tracking-wider">
                  {staff.full_name}
                </h2>
                <p className="text-xs text-amber-400 font-extrabold uppercase mt-0.5">
                  {staff.role} STAFF
                </p>
              </div>

              {staff.staff_number && (
                <div className="pt-1">
                  <span className="text-[10px] text-stone-500 font-bold uppercase block">
                    Staff ID Number
                  </span>
                  <span className="text-stone-300 font-mono font-extrabold text-xs">
                    {staff.staff_number}
                  </span>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* SCENARIO 1: VALID & ACTIVE STAFF */
          <div className="bg-stone-900 border border-stone-800 rounded-3xl p-8 sm:p-10 text-center shadow-2xl space-y-6">
            <div className="w-20 h-20 bg-emerald-950/90 text-emerald-400 rounded-3xl flex items-center justify-center mx-auto border-2 border-emerald-700 shadow-xl">
              <CheckCircle2 className="w-10 h-10 text-emerald-400" />
            </div>

            <div className="space-y-1">
              <span className="text-[11px] font-black text-emerald-400 uppercase tracking-widest block flex items-center justify-center gap-1">
                <ShieldCheck className="w-4 h-4 text-emerald-400" /> OFFICIAL VERIFICATION
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-wider">
                STAFF VERIFIED
              </h1>
            </div>

            {/* Photo & Details Container */}
            <div className="bg-stone-950 p-6 rounded-2xl border border-stone-800 space-y-4 shadow-inner">
              <StaffAvatar
                name={staff.full_name}
                avatarUrl={staff.avatar_url}
                role={staff.role}
                size="xl"
                className="w-28 h-28 mx-auto border-3 border-emerald-500 shadow-xl"
              />

              <div className="space-y-1">
                <h2 className="text-xl font-black text-white uppercase tracking-wider">
                  {staff.full_name}
                </h2>
                <div>
                  <span
                    className={`inline-block px-3 py-1 text-xs font-black rounded-lg uppercase tracking-wider border ${
                      staff.role === "admin"
                        ? "bg-amber-500/20 text-amber-300 border-amber-500/30"
                        : staff.role === "reception"
                        ? "bg-blue-500/20 text-blue-300 border-blue-500/30"
                        : "bg-red-900/30 text-red-300 border-red-800/40"
                    }`}
                  >
                    {staff.role} STAFF
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 text-left border-t border-stone-800">
                <div className="bg-stone-900/80 p-3 rounded-xl border border-stone-800">
                  <span className="text-[9px] text-stone-500 font-bold uppercase block">
                    Staff ID
                  </span>
                  <span className="text-amber-300 font-mono font-black text-xs">
                    {staff.staff_number || "SSX-VERIFIED"}
                  </span>
                </div>

                <div className="bg-stone-900/80 p-3 rounded-xl border border-stone-800">
                  <span className="text-[9px] text-stone-500 font-bold uppercase block">
                    Account Status
                  </span>
                  <span className="text-emerald-400 font-black text-xs uppercase flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> ACTIVE
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom Registered Staff Banner */}
            <div className="bg-emerald-950/60 border border-emerald-800 text-emerald-300 py-3 px-4 rounded-2xl text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              ✓ Registered Staff Member
            </div>
          </div>
        )}
      </main>

      {/* Public Footer */}
      <footer className="w-full max-w-md pb-4 pt-2 text-center text-[10px] text-stone-600 font-medium">
        © TableCore Personnel Verification Portal. All Rights Reserved.
      </footer>
    </div>
  );
}
