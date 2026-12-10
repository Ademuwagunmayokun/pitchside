"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Calendar, RefreshCw } from "lucide-react";
import { COMPETITION_FILTER_OPTIONS } from "@/config/business";
import type { CompetitionFilterKey, NormalizedFixture } from "@/types/football";
import { fetchUpcomingFixtures } from "@/lib/api-football";
import { formatLagosDateKey } from "@/lib/format";
import { MatchCard } from "@/components/MatchCard";

interface UpcomingMatchesExplorerProps {
  searchQuery: string;
  competition: CompetitionFilterKey;
  selectedDate: string;
  onCompetitionChange: (comp: CompetitionFilterKey) => void;
  onDateChange?: (date: string) => void;
  onResetFilters?: () => void;
  maxItems?: number;
  showHeading?: boolean;
  onFixturesLoaded?: (fixtures: NormalizedFixture[]) => void;
}

export function UpcomingMatchesExplorer({
  searchQuery,
  competition,
  selectedDate,
  onCompetitionChange,
  onDateChange,
  onResetFilters,
  maxItems,
  showHeading = true,
  onFixturesLoaded,
}: UpcomingMatchesExplorerProps) {
  const [fixtures, setFixtures] = useState<NormalizedFixture[]>([]);
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    let active = true;

    async function load() {
      await Promise.resolve();
      if (!active) return;
      setStatus("loading");
      setErrorMessage("");

      const res = await fetchUpcomingFixtures(
        selectedDate || undefined,
        refreshTick > 0
      );
      if (!active) return;

      if (res.status === "ok") {
        setFixtures(res.data);
        setStatus("ok");
        onFixturesLoaded?.(res.data);
      } else {
        setFixtures([]);
        setStatus("error");
        setErrorMessage(
          res.errorMessage ?? "Unable to fetch upcoming football fixtures."
        );
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [selectedDate, refreshTick, onFixturesLoaded]);

  const filteredMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return fixtures.filter((match) => {
      if (competition !== "all" && match.competition.filterKey !== competition) {
        return false;
      }

      if (selectedDate) {
        const matchDateKey = formatLagosDateKey(match.kickoffIso);
        if (matchDateKey !== selectedDate) {
          return false;
        }
      }

      if (q.length > 0) {
        const haystack = [
          match.homeTeam.name,
          match.awayTeam.name,
          match.competition.name,
          match.venue.name,
          match.venue.city,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) {
          return false;
        }
      }

      return true;
    });
  }, [fixtures, competition, searchQuery, selectedDate]);

  const visibleMatches = maxItems
    ? filteredMatches.slice(0, maxItems)
    : filteredMatches;

  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
      {showHeading && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1E293B]">
            Upcoming matches
          </h2>

          <div className="flex flex-wrap items-center gap-2.5">
            {onDateChange && (
              <input
                type="date"
                aria-label="Filter matches by date"
                value={selectedDate}
                onChange={(e) => onDateChange(e.target.value)}
                className="rounded border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs text-[#1E293B] focus:border-[#546EE5] focus:outline-none"
              />
            )}

            <button
              type="button"
              onClick={() => setRefreshTick((t) => t + 1)}
              disabled={status === "loading"}
              className="inline-flex items-center gap-1.5 rounded border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#475569] hover:text-[#1E293B] transition-colors disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${status === "loading" ? "animate-spin" : ""}`}
              />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      )}

      {/* Clean Filter Pills */}
      <div className="flex flex-wrap items-center gap-2 mb-7">
        {COMPETITION_FILTER_OPTIONS.map((opt) => {
          const active = competition === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onCompetitionChange(opt.value)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? "bg-[#546EE5] text-white"
                  : "bg-[#F8FAFC] border border-[#E2E8F0] text-[#475569] hover:border-[#546EE5] hover:text-[#546EE5]"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Loading Skeleton (4-column matching Hellotickets) */}
      {status === "loading" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((idx) => (
            <div key={idx} className="space-y-2.5">
              <div className="aspect-[16/10] rounded-lg bg-[#F1F5F9] animate-pulse" />
              <div className="h-3 w-2/3 rounded bg-[#F1F5F9] animate-pulse" />
              <div className="h-4 w-5/6 rounded bg-[#F1F5F9] animate-pulse" />
              <div className="h-4 w-1/4 rounded bg-[#F1F5F9] animate-pulse" />
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {status === "error" && (
        <div className="rounded-lg border border-[#D92D20]/30 bg-[#FEF2F2] p-8 text-center space-y-3">
          <AlertCircle className="h-8 w-8 text-[#D92D20] mx-auto" />
          <h3 className="text-lg font-bold text-[#1E293B]">
            Unable to Load Upcoming Fixtures
          </h3>
          <p className="text-sm text-[#475569] max-w-md mx-auto">
            {errorMessage}
          </p>
          <button
            type="button"
            onClick={() => setRefreshTick((t) => t + 1)}
            className="inline-flex items-center gap-2 rounded bg-[#546EE5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#445CD1] transition-colors cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Try Again</span>
          </button>
        </div>
      )}

      {/* Empty State */}
      {status === "ok" && visibleMatches.length === 0 && (
        <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-10 text-center space-y-3">
          <Calendar className="h-8 w-8 text-[#546EE5] mx-auto" />
          <h3 className="text-lg font-bold text-[#1E293B]">
            No Upcoming Matches Match Your Filters
          </h3>
          <p className="text-sm text-[#475569] max-w-md mx-auto">
            {selectedDate
              ? "No scheduled fixtures were found on this date for the selected competition."
              : "Try adjusting your search query or switching to All Matches."}
          </p>
          {onResetFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-2 inline-flex items-center justify-center rounded bg-[#546EE5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#445CD1] transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      )}

      {/* 4-Column Hellotickets Activity Grid */}
      {status === "ok" && visibleMatches.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-8">
          {visibleMatches.map((match) => (
            <MatchCard key={match.id} match={match} />
          ))}
        </div>
      )}
    </section>
  );
}
