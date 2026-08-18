"use client";

import React, { useState } from "react";

interface StaffAvatarProps {
  name: string;
  avatarUrl?: string | null;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  role?: string;
}

export default function StaffAvatar({
  name,
  avatarUrl,
  size = "md",
  className = "",
  role,
}: StaffAvatarProps) {
  const [imgError, setImgError] = useState(false);

  // Derive initial from staff name (e.g., Tariq Mehmood -> T)
  const initial = name && name.trim() ? name.trim().charAt(0).toUpperCase() : "?";

  // Size mappings
  const sizeClasses = {
    sm: "w-8 h-8 text-xs rounded-xl",
    md: "w-12 h-12 text-base rounded-2xl",
    lg: "w-20 h-20 text-2xl rounded-3xl",
    xl: "w-28 h-28 text-4xl rounded-3xl",
  }[size];

  // Role gradient fallback background
  const getRoleBg = () => {
    switch (role?.toLowerCase()) {
      case "admin":
        return "bg-gradient-to-br from-amber-500/30 to-amber-700/40 text-amber-300 border-amber-500/40";
      case "reception":
        return "bg-gradient-to-br from-blue-500/30 to-blue-700/40 text-blue-300 border-blue-500/40";
      case "kitchen":
        return "bg-gradient-to-br from-red-600/30 to-red-800/40 text-red-300 border-red-500/40";
      default:
        return "bg-gradient-to-br from-stone-800 to-stone-900 text-amber-400 border-stone-700";
    }
  };

  const showImage = Boolean(avatarUrl) && !imgError;

  return (
    <div
      className={`relative flex items-center justify-center shrink-0 border overflow-hidden shadow-lg transition-transform ${sizeClasses} ${
        showImage ? "border-stone-700 bg-stone-900" : getRoleBg()
      } ${className}`}
    >
      {showImage ? (
        <img
          src={avatarUrl!}
          alt={`${name}'s avatar`}
          onError={() => setImgError(true)}
          className="w-full h-full object-cover rounded-inherit"
        />
      ) : (
        <span className="font-black uppercase tracking-wider font-mono select-none">
          {initial}
        </span>
      )}
    </div>
  );
}
