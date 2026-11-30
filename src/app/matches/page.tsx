"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { MatchSearchPanel } from "@/components/MatchSearchPanel";
import { UpcomingMatchesExplorer } from "@/components/UpcomingMatchesExplorer";
import { LiveMatchesSection } from "@/components/LiveMatchesSection";
import type { CompetitionFilterKey } from "@/types/football";

function MatchesDirectoryInner() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") ?? "";
  const initialComp =
    (searchParams.get("comp") as CompetitionFilterKey | null) ?? "all";
  const initialDate = searchParams.get("date") ?? "";

  const [searchQuery, setSearchQuery] = useState(initialQ);
  const [competition, setCompetition] =
    useState<CompetitionFilterKey>(initialComp);
  const [selectedDate, setSelectedDate] = useState(initialDate);

  const handleReset = () => {
    setSearchQuery("");
    setCompetition("all");
    setSelectedDate("");
  };

  return (
    <div className="pb-10">
      {/* Page Header */}
      <section className="bg-[#09575c] text-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#2cc7a1]">
            Match Discovery &amp; Approved Tickets
          </span>
          <h1 className="font-display text-4xl sm:text-6xl font-bold uppercase tracking-tight mt-2">
            BROWSE MATCHES
          </h1>
          <p className="text-sm sm:text-base text-white/85 mt-2 max-w-2xl">
            Filter upcoming fixtures across Premier League, Champions League, La Liga,
            Serie A, Bundesliga, and international competitions.
          </p>
        </div>
      </section>

      {/* Elevated Search Bar */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
        <MatchSearchPanel
          searchQuery={searchQuery}
          competition={competition}
          selectedDate={selectedDate}
          onSearchQueryChange={setSearchQuery}
          onCompetitionChange={setCompetition}
          onDateChange={setSelectedDate}
          onSubmit={() => {
            const el = document.getElementById("directory-upcoming");
            el?.scrollIntoView({ behavior: "smooth" });
          }}
          onReset={handleReset}
          elevated
        />
      </div>

      <div id="directory-upcoming">
        <UpcomingMatchesExplorer
          searchQuery={searchQuery}
          competition={competition}
          selectedDate={selectedDate}
          onCompetitionChange={setCompetition}
          onResetFilters={handleReset}
        />
      </div>

      <LiveMatchesSection />
    </div>
  );
}

export default function MatchesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 text-sm text-[#565c5d]">
          Loading matches directory...
        </div>
      }
    >
      <MatchesDirectoryInner />
    </Suspense>
  );
}
