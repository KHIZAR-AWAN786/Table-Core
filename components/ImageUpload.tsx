"use client";

import React, { useRef, useState } from "react";
import { Upload, X, Image as ImageIcon, AlertCircle, RefreshCw } from "lucide-react";
import StaffAvatar from "@/components/StaffAvatar";

interface ImageUploadProps {
  currentAvatarUrl?: string | null;
  selectedFile: File | null;
  onFileSelect: (file: File | null) => void;
  onRemovePhoto?: () => void;
  staffName?: string;
  disabled?: boolean;
}

export default function ImageUpload({
  currentAvatarUrl,
  selectedFile,
  onFileSelect,
  onRemovePhoto,
  staffName = "Staff Member",
  disabled = false,
}: ImageUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Update local preview URL when selectedFile changes
  React.useEffect(() => {
    if (selectedFile) {
      const objectUrl = URL.createObjectURL(selectedFile);
      setPreviewUrl(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    } else {
      setPreviewUrl(null);
    }
  }, [selectedFile]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate image format
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type.toLowerCase())) {
      setError("Invalid file format. Please select JPG, PNG, or WEBP.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    // Validate size (5 MB)
    if (file.size > 5 * 1024 * 1024) {
      setError("Image size exceeds 5 MB limit. Please select a smaller photo.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    onFileSelect(file);
  };

  const handleClearSelection = () => {
    setError(null);
    onFileSelect(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const displayUrl = previewUrl || currentAvatarUrl || null;

  return (
    <div className="space-y-3">
      <label className="block text-[11px] font-black uppercase text-stone-400 tracking-wider">
        PROFILE PHOTO
      </label>

      {error && (
        <div className="p-3 bg-red-950/80 border border-red-800 rounded-2xl text-red-200 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex items-center gap-4 bg-stone-950 p-4 rounded-2xl border border-stone-800">
        {/* Preview Avatar */}
        <StaffAvatar
          name={staffName}
          avatarUrl={displayUrl}
          size="lg"
        />

        <div className="flex-1 space-y-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/jpeg,image/jpg,image/png,image/webp"
            className="hidden"
            disabled={disabled}
          />

          <div className="flex flex-wrap items-center gap-2">
            {/* Primary Action Button */}
            <button
              type="button"
              disabled={disabled}
              onClick={() => fileInputRef.current?.click()}
              className="py-2 px-3.5 bg-stone-800 hover:bg-stone-700 text-stone-200 hover:text-white rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all border border-stone-700 cursor-pointer flex items-center gap-1.5"
            >
              {displayUrl ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
                  Change Photo
                </>
              ) : (
                <>
                  <Upload className="w-3.5 h-3.5 text-amber-400" />
                  Upload Photo
                </>
              )}
            </button>

            {/* Remove / Clear Button */}
            {selectedFile && (
              <button
                type="button"
                disabled={disabled}
                onClick={handleClearSelection}
                className="py-2 px-3 bg-red-950/70 hover:bg-red-900 text-red-300 rounded-xl text-xs font-extrabold uppercase tracking-wider border border-red-800/80 transition-all flex items-center gap-1 cursor-pointer"
                title="Cancel selected file"
              >
                <X className="w-3.5 h-3.5" />
                Clear
              </button>
            )}

            {!selectedFile && currentAvatarUrl && onRemovePhoto && (
              <button
                type="button"
                disabled={disabled}
                onClick={onRemovePhoto}
                className="py-2 px-3 bg-red-950/70 hover:bg-red-900 text-red-300 rounded-xl text-xs font-extrabold uppercase tracking-wider border border-red-800/80 transition-all flex items-center gap-1 cursor-pointer"
                title="Remove photo from profile"
              >
                <X className="w-3.5 h-3.5" />
                Remove Photo
              </button>
            )}
          </div>

          <p className="text-[10px] text-stone-500 font-medium">
            Allowed: JPG, PNG, WEBP. Max size 5 MB.
          </p>
        </div>
      </div>
    </div>
  );
}
