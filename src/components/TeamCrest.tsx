"use client";

import { useState } from "react";

interface TeamCrestProps {
  src?: string;
  alt: string;
  monogram: string;
  accentColor?: string;
  size?: "sm" | "md" | "lg";
}

export function TeamCrest({
  src,
  alt,
  monogram,
  accentColor = "#09575c",
  size = "md",
}: TeamCrestProps) {
  const [failed, setFailed] = useState(false);

  const sizeClass =
    size === "sm"
      ? "h-7 w-7 text-[10px]"
      : size === "lg"
        ? "h-14 w-14 text-sm"
        : "h-10 w-10 text-xs";

  if (!src || failed) {
    return (
      <div
        aria-label={alt}
        className={`${sizeClass} shrink-0 rounded-full border border-[#dfe3e3] bg-[#f7f8f8] flex items-center justify-center font-display font-bold tracking-wider uppercase`}
        style={{ color: accentColor }}
      >
        {monogram.slice(0, 3)}
      </div>
    );
  }

  return (
    <div
      className={`${sizeClass} shrink-0 rounded-full border border-[#e6e9e9] bg-white p-1.5 flex items-center justify-center overflow-hidden`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        className="h-full w-full object-contain"
        onError={() => setFailed(true)}
      />
    </div>
  );
}

interface CompetitionLogoProps {
  src?: string;
  alt: string;
}

export function CompetitionLogo({ src, alt }: CompetitionLogoProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#09575c]/10 text-[9px] font-bold text-[#09575c] uppercase">
        {alt.slice(0, 2)}
      </span>
    );
  }

  return (
    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white p-0.5 border border-[#e6e9e9] overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        className="h-full w-full object-contain"
        onError={() => setFailed(true)}
      />
    </span>
  );
}
