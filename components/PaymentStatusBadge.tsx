"use client";

import React from "react";
import { PaymentStatus } from "@/types/cart";
import { AlertCircle, Clock, CheckCircle2, RotateCcw, Ban } from "lucide-react";

interface PaymentStatusBadgeProps {
  status?: PaymentStatus;
  size?: "sm" | "md" | "lg";
  showIcon?: boolean;
}

export default function PaymentStatusBadge({
  status = "unpaid",
  size = "md",
  showIcon = true,
}: PaymentStatusBadgeProps) {
  const normStatus = String(status).toLowerCase();

  let label = "UNPAID";
  let badgeStyles = "bg-red-950/80 text-red-300 border-red-800/80";
  let Icon = AlertCircle;

  if (normStatus === "paid") {
    label = "PAID";
    badgeStyles = "bg-emerald-950/90 text-emerald-300 border-emerald-700/90";
    Icon = CheckCircle2;
  } else if (normStatus === "partially_paid" || normStatus === "partiallypaid") {
    label = "PARTIALLY PAID";
    badgeStyles = "bg-amber-950/90 text-amber-300 border-amber-600/90";
    Icon = Clock;
  } else if (normStatus === "refunded") {
    label = "REFUNDED";
    badgeStyles = "bg-purple-950/90 text-purple-300 border-purple-700/90";
    Icon = RotateCcw;
  } else if (normStatus === "voided") {
    label = "VOIDED";
    badgeStyles = "bg-zinc-800 text-zinc-400 border-zinc-700";
    Icon = Ban;
  }

  const sizeStyles =
    size === "sm"
      ? "text-[10px] px-2 py-0.5 gap-1 font-bold"
      : size === "lg"
      ? "text-sm px-3.5 py-1.5 gap-2 font-black"
      : "text-xs px-2.5 py-1 gap-1.5 font-extrabold";

  return (
    <span
      className={`inline-flex items-center rounded-lg border uppercase tracking-wider shadow-sm transition-colors ${badgeStyles} ${sizeStyles}`}
    >
      {showIcon && <Icon className={size === "sm" ? "w-3 h-3" : size === "lg" ? "w-4 h-4" : "w-3.5 h-3.5"} />}
      <span>{label}</span>
    </span>
  );
}
