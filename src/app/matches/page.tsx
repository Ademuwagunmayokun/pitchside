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
      {/* Light Airy Header matching Hellotickets */}
      <section className="bg-[#F4F7FE] py-10 sm:py-12 border-b border-[#E2E8F0]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-5">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1E293B]">
              Browse football matches
            </h1>
            <p className="text-sm sm:text-base text-[#475569] mt-1.5 max-w-2xl">
              Filter upcoming fixtures across Premier League, Champions League, La Liga,
              Serie A, Bundesliga, and international competitions.
            </p>
          </div>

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
          />
        </div>
      </section>

      <div id="directory-upcoming">
        <UpcomingMatchesExplorer
          searchQuery={searchQuery}
          competition={competition}
          selectedDate={selectedDate}
          onCompetitionChange={setCompetition}
          onDateChange={setSelectedDate}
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
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-16 text-sm text-[#64748B]">
          Loading matches directory...
        </div>
      }
    >
      <MatchesDirectoryInner />
    </Suspense>
  );
}
