"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { BUSINESS_CONFIG } from "@/config/business";
import type { CompetitionFilterKey } from "@/types/football";
import { MatchSearchPanel } from "@/components/MatchSearchPanel";
import { UpcomingMatchesExplorer } from "@/components/UpcomingMatchesExplorer";
import { LiveMatchesSection } from "@/components/LiveMatchesSection";
import { HowItWorksSection } from "@/components/HowItWorksSection";

export function HomeClient() {
  const [searchQuery, setSearchQuery] = useState("");
  const [competition, setCompetition] = useState<CompetitionFilterKey>("all");
  const [selectedDate, setSelectedDate] = useState("");

  const handleReset = () => {
    setSearchQuery("");
    setCompetition("all");
    setSelectedDate("");
  };

  const scrollToMatches = () => {
    const el = document.getElementById("upcoming-matches");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      {/* HOMEPAGE HERO */}
      <section className="relative bg-[#09575c] text-white overflow-hidden">
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/hero-stadium.jpg"
            alt="Packed football stadium under floodlights before kickoff"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#09575c]/92 via-[#09575c]/75 to-[#09575c]/35" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16 pb-28 sm:pt-24 sm:pb-36">
          <div className="max-w-3xl space-y-6">
            {/* Small Trust Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/25 px-3.5 py-1.5 text-xs font-medium text-white">
              <ShieldCheck className="h-3.5 w-3.5 text-[#2cc7a1]" />
              <span>{BUSINESS_CONFIG.brand.trustBadge}</span>
            </div>

            {/* Editorial Condensed Headline */}
            <h1 className="font-display text-5xl sm:text-7xl lg:text-[5.25rem] font-bold uppercase tracking-tight leading-[0.94] text-white">
              BE THERE WHEN HISTORY IS MADE.
            </h1>

            {/* Supporting Copy */}
            <p className="text-base sm:text-lg text-white/90 max-w-xl leading-relaxed">
              Find your next football experience. Discover upcoming matches and secure
              your place in the stadium.
            </p>

            {/* Dual CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/matches"
                className="inline-flex items-center gap-2 rounded-xl bg-[#2cc7a1] px-6 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#09575c] transition-colors hover:bg-white"
              >
                <span>Explore Matches</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 rounded-xl border border-white/40 bg-black/20 px-6 py-3.5 text-xs sm:text-sm font-semibold uppercase tracking-wider text-white transition-colors hover:bg-white/15"
              >
                <span>How It Works</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FLOATING ELEVATED SEARCH PANEL */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 -mt-14 relative z-20">
        <MatchSearchPanel
          searchQuery={searchQuery}
          competition={competition}
          selectedDate={selectedDate}
          onSearchQueryChange={setSearchQuery}
          onCompetitionChange={setCompetition}
          onDateChange={setSelectedDate}
          onSubmit={scrollToMatches}
          onReset={handleReset}
          elevated
        />
      </section>

      {/* UPCOMING MATCHES */}
      <div id="upcoming-matches" className="scroll-mt-24">
        <UpcomingMatchesExplorer
          searchQuery={searchQuery}
          competition={competition}
          selectedDate={selectedDate}
          onCompetitionChange={setCompetition}
          onResetFilters={handleReset}
        />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-6 flex justify-center">
          <Link
            href="/matches"
            className="inline-flex items-center gap-2 rounded-xl border border-[#dfe3e3] bg-white px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[#09575c] hover:border-[#09575c] transition-colors"
          >
            <span>Open Full Match Directory</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* LIVE MATCHES SECTION (NO TICKET SALES FOR IN-PROGRESS FIXTURES) */}
      <LiveMatchesSection />

      {/* HOW IT WORKS */}
      <HowItWorksSection />
    </>
  );
}
