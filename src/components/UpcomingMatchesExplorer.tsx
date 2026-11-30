"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Calendar, Info, RefreshCw } from "lucide-react";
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
  onResetFilters?: () => void;
  maxItems?: number;
  showHeading?: boolean;
}

export function UpcomingMatchesExplorer({
  searchQuery,
  competition,
  selectedDate,
  onCompetitionChange,
  onResetFilters,
  maxItems,
  showHeading = true,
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
  }, [selectedDate, refreshTick]);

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
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-14 pb-8">
      {showHeading && (
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#095c51]">
              Live Online Match Schedules
            </span>
            <h2 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-[#162223] mt-1">
              UPCOMING MATCHES
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2 rounded-xl bg-white border border-[#dfe3e3] px-3.5 py-2 text-xs text-[#565c5d]">
              <Info className="h-4 w-4 text-[#09575c] shrink-0" />
              <span>
                Times in <strong>Africa/Lagos (WAT)</strong>
              </span>
            </div>

            <button
              type="button"
              onClick={() => setRefreshTick((t) => t + 1)}
              disabled={status === "loading"}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#dfe3e3] bg-white px-3.5 py-2 text-xs font-semibold text-[#09575c] hover:border-[#09575c] transition-colors disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${status === "loading" ? "animate-spin" : ""}`}
              />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      )}

      {/* Competition Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-8">
        {COMPETITION_FILTER_OPTIONS.map((opt) => {
          const active = competition === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onCompetitionChange(opt.value)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? "bg-[#09575c] text-white"
                  : "bg-white border border-[#dfe3e3] text-[#565c5d] hover:border-[#09575c]/50 hover:text-[#09575c]"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Loading Skeleton */}
      {status === "loading" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div
              key={idx}
              className="h-[420px] rounded-2xl border border-[#dfe3e3] bg-white animate-pulse"
            />
          ))}
        </div>
      )}

      {/* Error State */}
      {status === "error" && (
        <div className="bg-white rounded-2xl border border-[#c23b3b]/30 p-8 text-center space-y-3">
          <AlertCircle className="h-8 w-8 text-[#c23b3b] mx-auto" />
          <h3 className="font-display text-2xl font-bold uppercase text-[#162223]">
            Unable to Load Upcoming Fixtures
          </h3>
          <p className="text-sm text-[#565c5d] max-w-md mx-auto">
            {errorMessage}
          </p>
          <button
            type="button"
            onClick={() => setRefreshTick((t) => t + 1)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#09575c] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#095c51] transition-colors cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Try Again</span>
          </button>
        </div>
      )}

      {/* Match Grid or Empty State */}
      {status === "ok" && visibleMatches.length === 0 && (
        <div className="bg-white rounded-2xl border border-[#dfe3e3] p-10 text-center space-y-3">
          <Calendar className="h-8 w-8 text-[#09575c] mx-auto" />
          <h3 className="font-display text-2xl font-bold uppercase text-[#162223]">
            No Upcoming Matches Match Your Filters
          </h3>
          <p className="text-sm text-[#565c5d] max-w-md mx-auto">
            {selectedDate
              ? "No scheduled fixtures were found on this date for the selected competition."
              : "Try adjusting your search query or switching to All Matches."}
          </p>
          {onResetFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-2 inline-flex items-center justify-center rounded-xl bg-[#09575c] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#095c51] transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      )}

      {status === "ok" && visibleMatches.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleMatches.map((match) => (
            <MatchCard key={match.id} match={match} />
          ))}
        </div>
      )}
    </section>
  );
}
