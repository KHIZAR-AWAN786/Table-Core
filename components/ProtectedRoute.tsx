"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { StaffRole } from "@/types/auth";
import { Lock, ShieldAlert, Utensils, Loader2 } from "lucide-react";
import Link from "next/link";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles: StaffRole[];
}

export default function ProtectedRoute({
  children,
  allowedRoles,
}: ProtectedRouteProps) {
  const { user, staffProfile, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/staff/login");
    }
  }, [loading, user, router]);

  // 1. Auth Loading State (Prevents brief UI flashing)
  if (loading) {
    return (
      <div className="min-h-screen bg-stone-950 flex flex-col items-center justify-center text-stone-200">
        <div className="p-8 bg-stone-900 border border-stone-800 rounded-3xl shadow-2xl flex flex-col items-center gap-4 text-center max-w-sm">
          <Loader2 className="w-10 h-10 text-[#FE9A00] animate-spin" />
          <div>
            <h3 className="font-extrabold text-lg text-white uppercase tracking-wider">
              Checking Staff Access...
            </h3>
            <p className="text-xs text-stone-400 mt-1">
              Verifying authentication & role permissions
            </p>
          </div>
        </div>
      </div>
    );
  }

  // 2. Unauthenticated State (Redirecting to login)
  if (!user) {
    return (
      <div className="min-h-screen bg-stone-950 flex flex-col items-center justify-center text-stone-200">
        <div className="p-8 bg-stone-900 border border-stone-800 rounded-3xl shadow-2xl flex flex-col items-center gap-4 text-center max-w-sm">
          <Lock className="w-10 h-10 text-amber-400" />
          <div>
            <h3 className="font-extrabold text-lg text-white uppercase tracking-wider">
              Authentication Required
            </h3>
            <p className="text-xs text-stone-400 mt-1">
              Redirecting to staff login...
            </p>
          </div>
        </div>
      </div>
    );
  }

  // 3. Unauthorized State (Authenticated user lacks required role)
  const userRole = staffProfile?.role;
  const isAuthorized = userRole ? allowedRoles.includes(userRole) : false;

  if (!isAuthorized) {
    const defaultDashboard =
      userRole === "admin"
        ? "/admin"
        : userRole === "reception"
        ? "/reception"
        : userRole === "kitchen"
        ? "/kitchen"
        : "/staff/login";

    return (
      <div className="min-h-screen bg-stone-950 flex flex-col items-center justify-center p-4 text-stone-100 font-sans">
        <div className="bg-stone-900 border border-red-900/60 rounded-3xl p-8 max-w-md w-full text-center shadow-2xl space-y-5">
          <div className="w-16 h-16 bg-red-950/80 border border-red-800 text-red-400 rounded-2xl flex items-center justify-center mx-auto shadow-lg">
            <ShieldAlert className="w-9 h-9" />
          </div>

          <div>
            <h2 className="text-2xl font-black uppercase text-white tracking-wider">
              ACCESS DENIED
            </h2>
            <p className="text-xs text-stone-400 mt-2">
              Your logged-in role (<span className="text-amber-400 font-bold uppercase">{userRole || "unknown"}</span>) does not have authorization to view this section.
            </p>
          </div>

          <div className="pt-2">
            <Link
              href={defaultDashboard}
              className="inline-flex items-center justify-center gap-2 w-full py-3.5 px-6 bg-[#B32B20] hover:bg-red-700 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-lg transition-all"
            >
              <Utensils className="w-4 h-4 text-amber-300" />
              Go to Authorized Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 4. Authorized State
  return <>{children}</>;
}
