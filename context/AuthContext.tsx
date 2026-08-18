"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { User } from "@supabase/supabase-js";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { AuthContextType, StaffProfile } from "@/types/auth";

const AuthContext = createContext<AuthContextType>({
  user: null,
  staffProfile: null,
  loading: true,
  signIn: async () => ({ error: new Error("Auth not initialized") }),
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [staffProfile, setStaffProfile] = useState<StaffProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch staff profile corresponding to auth.users id
  const fetchStaffProfile = async (userId: string) => {
    if (!isSupabaseConfigured) return null;
    try {
      const { data, error } = await supabase
        .from("staff_profiles")
        .select("*")
        .eq("id", userId)
        .single();

      if (error || !data) {
        console.warn("No staff profile found for authenticated user:", userId, error);
        return null;
      }
      return data as StaffProfile;
    } catch (err) {
      console.error("Failed to fetch staff profile:", err);
      return null;
    }
  };

  useEffect(() => {
    let isMounted = true;

    const initAuth = async () => {
      if (!isSupabaseConfigured) {
        if (isMounted) setLoading(false);
        return;
      }

      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (session?.user) {
          if (isMounted) setUser(session.user);
          const profile = await fetchStaffProfile(session.user.id);
          if (isMounted) setStaffProfile(profile);
        } else {
          if (isMounted) {
            setUser(null);
            setStaffProfile(null);
          }
        }
      } catch (err) {
        console.error("Error retrieving auth session:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    initAuth();

    if (isSupabaseConfigured) {
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange(async (_event, session) => {
        if (session?.user) {
          setUser(session.user);
          const profile = await fetchStaffProfile(session.user.id);
          setStaffProfile(profile);
        } else {
          setUser(null);
          setStaffProfile(null);
        }
        setLoading(false);
      });

      return () => {
        isMounted = false;
        subscription.unsubscribe();
      };
    } else {
      setLoading(false);
    }
  }, []);

  const signIn = async (email: string, pass: string) => {
    if (!isSupabaseConfigured) {
      return { error: new Error("Supabase is not configured in .env.local") };
    }
    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: pass,
    });

    if (error) {
      setLoading(false);
      return { error };
    }

    if (data.user) {
      setUser(data.user);
      const profile = await fetchStaffProfile(data.user.id);
      setStaffProfile(profile);
    }

    setLoading(false);
    return { error: null };
  };

  const signOut = async () => {
    if (!isSupabaseConfigured) return;
    setLoading(true);
    await supabase.auth.signOut();
    setUser(null);
    setStaffProfile(null);
    setLoading(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        staffProfile,
        loading,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
