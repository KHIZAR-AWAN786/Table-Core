"use client";

import React, { useEffect, useState, useRef } from "react";
import { StaffProfile } from "@/types/auth";
import StaffAvatar from "@/components/StaffAvatar";
import QRCode from "qrcode";
import { Download, Printer, X, CheckCircle2, ShieldCheck } from "lucide-react";

interface StaffCardModalProps {
  staff: StaffProfile | null;
  onClose: () => void;
}

export default function StaffCardModal({ staff, onClose }: StaffCardModalProps) {
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>("");
  const [verificationUrl, setVerificationUrl] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState(true);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!staff) return;

    // Determine verification URL using environment variable or browser origin
    const token = staff.verification_token || staff.id.replace(/-/g, "");
    const baseUrl =
      process.env.NEXT_PUBLIC_APP_URL ||
      process.env.NEXT_PUBLIC_SITE_URL ||
      (typeof window !== "undefined" ? window.location.origin : "https://tablecore.com");

    const fullUrl = `${baseUrl}/staff/verify/${token}`;
    setVerificationUrl(fullUrl);

    // Generate QR Code data URL
    QRCode.toDataURL(fullUrl, {
      width: 250,
      margin: 1,
      color: {
        dark: "#1c1917", // dark stone color for crisp contrast
        light: "#ffffff",
      },
    })
      .then((url) => {
        setQrCodeDataUrl(url);
        setIsGenerating(false);
      })
      .catch((err) => {
        console.error("QR Code generation error:", err);
        setIsGenerating(false);
      });
  }, [staff]);

  if (!staff) return null;

  const staffNumberStr = staff.staff_number || `SSX-${staff.id.slice(0, 5).toUpperCase()}`;

  // Download Staff Card as high-res PNG image
  const handleDownload = async () => {
    if (!cardRef.current) return;

    try {
      // Create offscreen canvas for high-resolution rendering
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const width = 450;
      const height = 720;
      canvas.width = width;
      canvas.height = height;

      // 1. Background gradient (dark theme matching TableCore)
      const bgGradient = ctx.createLinearGradient(0, 0, 0, height);
      bgGradient.addColorStop(0, "#1c1917");
      bgGradient.addColorStop(1, "#0c0a09");
      ctx.fillStyle = bgGradient;
      ctx.fillRect(0, 0, width, height);

      // Card outer border & rounded corner rect
      ctx.strokeStyle = "#44403c";
      ctx.lineWidth = 4;
      ctx.strokeRect(8, 8, width - 16, height - 16);

      // 2. Top Header Banner (TableCore Red)
      const headerGradient = ctx.createLinearGradient(0, 0, width, 0);
      headerGradient.addColorStop(0, "#B32B20");
      headerGradient.addColorStop(1, "#881337");
      ctx.fillStyle = headerGradient;
      ctx.fillRect(12, 12, width - 24, 85);

      // Header Text
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "900 20px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("TABLECORE", width / 2, 48);

      ctx.fillStyle = "#FE9A00";
      ctx.font = "bold 11px sans-serif";
      ctx.fillText("OFFICIAL STAFF IDENTIFICATION", width / 2, 70);

      // 3. Staff Avatar Section
      const avatarSize = 130;
      const avatarX = width / 2 - avatarSize / 2;
      const avatarY = 120;

      // Draw Avatar Circle / Container
      ctx.save();
      ctx.beginPath();
      ctx.arc(width / 2, avatarY + avatarSize / 2, avatarSize / 2, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();

      if (staff.avatar_url) {
        const img = new Image();
        img.crossOrigin = "anonymous";
        await new Promise((resolve) => {
          img.onload = resolve;
          img.onerror = resolve;
          img.src = staff.avatar_url!;
        });

        if (img.complete && img.naturalWidth > 0) {
          ctx.drawImage(img, avatarX, avatarY, avatarSize, avatarSize);
        } else {
          // Fallback initial
          ctx.fillStyle = "#292524";
          ctx.fillRect(avatarX, avatarY, avatarSize, avatarSize);
          ctx.fillStyle = "#FE9A00";
          ctx.font = "900 48px sans-serif";
          ctx.fillText(staff.full_name.charAt(0).toUpperCase(), width / 2, avatarY + 80);
        }
      } else {
        // Fallback initial
        ctx.fillStyle = "#292524";
        ctx.fillRect(avatarX, avatarY, avatarSize, avatarSize);
        ctx.fillStyle = "#FE9A00";
        ctx.font = "900 48px sans-serif";
        ctx.fillText(staff.full_name.charAt(0).toUpperCase(), width / 2, avatarY + 80);
      }
      ctx.restore();

      // Avatar Border
      ctx.strokeStyle = "#FE9A00";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(width / 2, avatarY + avatarSize / 2, avatarSize / 2, 0, Math.PI * 2);
      ctx.stroke();

      // 4. Staff Name & Role
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "900 22px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(staff.full_name.toUpperCase(), width / 2, 285);

      ctx.fillStyle = "#FE9A00";
      ctx.font = "bold 13px sans-serif";
      ctx.fillText(`${staff.role.toUpperCase()} STAFF`, width / 2, 310);

      // Staff ID Number Box
      ctx.fillStyle = "#292524";
      ctx.beginPath();
      ctx.roundRect(width / 2 - 120, 330, 240, 32, 10);
      ctx.fill();
      ctx.strokeStyle = "#57534e";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = "#E7E5E4";
      ctx.font = "bold 13px monospace";
      ctx.fillText(`STAFF ID: ${staffNumberStr}`, width / 2, 351);

      // 5. QR Code
      if (qrCodeDataUrl) {
        const qrImg = new Image();
        await new Promise((resolve) => {
          qrImg.onload = resolve;
          qrImg.src = qrCodeDataUrl;
        });

        // Draw white background box for QR code
        const qrSize = 170;
        const qrX = width / 2 - qrSize / 2;
        const qrY = 385;

        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.roundRect(qrX - 10, qrY - 10, qrSize + 20, qrSize + 20, 14);
        ctx.fill();

        ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
      }

      // 6. Footer Verified Badge
      const footerY = 620;
      ctx.fillStyle = "#064e3b";
      ctx.beginPath();
      ctx.roundRect(width / 2 - 110, footerY, 220, 38, 12);
      ctx.fill();
      ctx.strokeStyle = "#10b981";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = "#34d399";
      ctx.font = "900 13px sans-serif";
      ctx.fillText("✓ VERIFIED STAFF", width / 2, footerY + 24);

      // Footer Organization text
      ctx.fillStyle = "#78716c";
      ctx.font = "10px sans-serif";
      ctx.fillText("TableCore Personnel Management System", width / 2, 690);

      // Convert canvas to image download
      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = `${staffNumberStr}_${staff.full_name.replace(/\s+/g, "_")}_StaffCard.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Error generating card image download:", err);
    }
  };

  // Trigger window print formatted for ID card
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto print:p-0 print:bg-white">
      {/* Container - Modal wrapper hidden in print */}
      <div className="bg-stone-900 border border-stone-800 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-6 print:border-none print:shadow-none print:p-0 print:bg-transparent">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-stone-800 pb-4 print:hidden">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-black uppercase text-white tracking-wider">
              Staff ID Card Preview
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 bg-stone-800 text-stone-400 hover:text-white rounded-xl cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* PRINTABLE / DISPLAYABLE STAFF CARD ELEMENT */}
        <div className="print-card-wrapper flex justify-center">
          <div
            ref={cardRef}
            id="printable-staff-card"
            className="w-full max-w-[340px] bg-gradient-to-b from-stone-900 via-stone-900 to-stone-950 border-2 border-stone-700 rounded-3xl p-6 shadow-2xl text-center space-y-4 relative overflow-hidden select-none"
          >
            {/* Top Branding Banner */}
            <div className="bg-gradient-to-r from-[#B32B20] to-red-800 text-white rounded-2xl py-3 px-4 shadow-md -mx-2 -mt-2">
              <h3 className="font-black text-sm uppercase tracking-wider block">
                TABLECORE
              </h3>
              <span className="text-[9px] font-extrabold text-amber-300 uppercase tracking-widest block">
                STAFF IDENTIFICATION
              </span>
            </div>

            {/* Staff Photo */}
            <div className="flex justify-center pt-2">
              <StaffAvatar
                name={staff.full_name}
                avatarUrl={staff.avatar_url}
                role={staff.role}
                size="xl"
                className="w-24 h-24 border-3 border-amber-500 shadow-xl"
              />
            </div>

            {/* Staff Name & Role */}
            <div className="space-y-1">
              <h4 className="text-lg font-black text-white uppercase tracking-wider line-clamp-1">
                {staff.full_name}
              </h4>
              <span
                className={`inline-block px-3 py-1 text-[10px] font-black rounded-lg uppercase tracking-wider border ${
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

            {/* Staff ID Number */}
            <div className="bg-stone-950/90 py-2 px-3 rounded-xl border border-stone-800 inline-block w-full">
              <span className="text-stone-400 text-[10px] font-bold uppercase tracking-wider block">
                STAFF ID
              </span>
              <span className="text-amber-300 font-mono font-black text-xs">
                {staffNumberStr}
              </span>
            </div>

            {/* QR Code Container */}
            <div className="flex flex-col items-center justify-center pt-1 space-y-1">
              <div className="bg-white p-2.5 rounded-2xl shadow-lg border border-stone-300 inline-block">
                {isGenerating ? (
                  <div className="w-32 h-32 flex items-center justify-center text-xs text-stone-500 font-bold animate-pulse">
                    Generating QR...
                  </div>
                ) : qrCodeDataUrl ? (
                  <img
                    src={qrCodeDataUrl}
                    alt="Staff Verification QR Code"
                    className="w-32 h-32 object-contain"
                  />
                ) : (
                  <div className="w-32 h-32 flex items-center justify-center text-xs text-red-500">
                    Failed to load QR
                  </div>
                )}
              </div>
              <span className="text-[9px] text-stone-500 font-bold uppercase tracking-widest pt-1">
                SCAN TO VERIFY EMPLOYEE
              </span>
            </div>

            {/* Verified Badge Indicator */}
            <div className="bg-emerald-950/80 border border-emerald-800 text-emerald-400 py-2 px-4 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-sm">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              VERIFIED STAFF
            </div>
          </div>
        </div>

        {/* Action Buttons (Download & Print) */}
        <div className="space-y-3 pt-2 border-t border-stone-800 print:hidden">
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleDownload}
              className="py-3 px-4 bg-[#FE9A00] hover:bg-amber-500 text-gray-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              <Download className="w-4 h-4" />
              DOWNLOAD CARD
            </button>

            <button
              onClick={handlePrint}
              className="py-3 px-4 bg-stone-800 hover:bg-stone-700 text-stone-100 font-black text-xs uppercase tracking-wider rounded-xl transition-all border border-stone-700 flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              <Printer className="w-4 h-4 text-amber-400" />
              PRINT CARD
            </button>
          </div>

          <p className="text-[10px] text-stone-500 text-center font-medium">
            Verification link: <span className="font-mono text-stone-400">{verificationUrl}</span>
          </p>
        </div>
      </div>

      {/* Global CSS for Clean Printing of Staff ID Card */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #printable-staff-card,
          #printable-staff-card * {
            visibility: visible !important;
          }
          #printable-staff-card {
            position: absolute !important;
            left: 50% !important;
            top: 50% !important;
            transform: translate(-50%, -50%) !important;
            box-shadow: none !important;
            border: 2px solid #000 !important;
            background: #1c1917 !important;
            color: #fff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>
    </div>
  );
}
