"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Utensils, Lock, Mail, AlertCircle, ArrowRight, Home } from "lucide-react";
import Link from "next/link";

export default function StaffLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { signIn, user, staffProfile, loading } = useAuth();
  const router = useRouter();

  // If already logged in, redirect to authorized dashboard
  useEffect(() => {
    if (!loading && user && staffProfile) {
      if (staffProfile.role === "admin") {
        router.push("/admin");
      } else if (staffProfile.role === "reception") {
        router.push("/reception");
      } else if (staffProfile.role === "kitchen") {
        router.push("/kitchen");
      }
    }
  }, [user, staffProfile, loading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!email.trim() || !password.trim()) {
      setErrorMsg("Please enter both email and password.");
      return;
    }

    setIsSubmitting(true);
    const { error } = await signIn(email.trim(), password.trim());
    setIsSubmitting(false);

    if (error) {
      setErrorMsg(error.message || "Invalid credentials. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-stone-950 flex flex-col justify-center items-center p-4 font-sans text-stone-100 relative">
      {/* Top Left Return to Menu Link */}
      <div className="absolute top-6 left-6">
        <Link
          href="/"
          className="p-2.5 bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-300 hover:text-white rounded-xl transition-all flex items-center gap-2 text-xs font-bold"
        >
          <Home className="w-4 h-4 text-amber-400" />
          Customer Menu
        </Link>
      </div>

      <div className="w-full max-w-md bg-stone-900/90 border border-stone-800 rounded-3xl p-8 shadow-2xl space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-[#B32B20] text-amber-300 rounded-2xl flex items-center justify-center mx-auto shadow-xl border border-red-900/60">
            <Utensils className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-black uppercase tracking-widest text-white mt-3">
            TABLECORE
          </h1>
          <p className="text-xs text-amber-400 font-extrabold tracking-wider uppercase">
            STAFF LOGIN
          </p>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="bg-red-950/80 border border-red-800 text-red-200 p-4 rounded-2xl text-xs font-semibold flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-stone-400 uppercase tracking-wider mb-2">
              Staff Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-stone-500 absolute left-3.5 top-3.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="staff@tablecore.com"
                className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-xl py-3 pl-10 pr-4 text-xs font-semibold text-white placeholder-stone-600 focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-400 uppercase tracking-wider mb-2">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-stone-500 absolute left-3.5 top-3.5" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-xl py-3 pl-10 pr-4 text-xs font-semibold text-white placeholder-stone-600 focus:outline-none transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 bg-[#FE9A00] hover:bg-amber-500 text-gray-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50 mt-2"
          >
            {isSubmitting ? (
              "Authenticating..."
            ) : (
              <>
                LOGIN
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="pt-2 text-center text-[11px] text-stone-500 border-t border-stone-800/80">
          Authorized restaurant personnel only • Role-Based Access Control
        </div>
      </div>
    </div>
  );
}
