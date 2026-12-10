"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle, Radio, RefreshCw } from "lucide-react";
import type { NormalizedFixture } from "@/types/football";
import { fetchLiveFixtures } from "@/lib/api-football";
import { formatKickoffTime, formatTimestampLagos } from "@/lib/format";
import { CompetitionLogo, TeamCrest } from "@/components/TeamCrest";

export function LiveMatchesSection() {
  const [fixtures, setFixtures] = useState<NormalizedFixture[]>([]);
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [lastUpdatedIso, setLastUpdatedIso] = useState<string>("");
  const [refreshing, setRefreshing] = useState(false);

  const loadLive = useCallback(async (forceRefresh = false) => {
    if (forceRefresh) {
      setRefreshing(true);
    }
    const result = await fetchLiveFixtures(forceRefresh);
    setFixtures(result.data);
    setStatus(result.status);
    setErrorMessage(result.errorMessage ?? "");
    setLastUpdatedIso(result.cachedAtIso);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    let active = true;

    async function init() {
      const result = await fetchLiveFixtures(false);
      if (!active) return;
      setFixtures(result.data);
      setStatus(result.status);
      setErrorMessage(result.errorMessage ?? "");
      setLastUpdatedIso(result.cachedAtIso);
    }

    void init();

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void loadLive(true);
      }
    }, 60_000);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [loadLive]);

  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
      <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#E2E8F0]">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D92D20] mb-1">
              <Radio className="h-3.5 w-3.5 animate-pulse" />
              <span>LIVE MATCH TRACKER</span>
            </div>
            <h2 className="text-xl font-bold text-[#1E293B]">
              Live matches in progress
            </h2>
            <p className="text-xs text-[#64748B] mt-1">
              Real-time scores in Africa/Lagos (WAT). Ticket orders close once kickoff
              begins.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {lastUpdatedIso && status === "ok" && (
              <span className="text-xs text-[#64748B]">
                Updated {formatTimestampLagos(lastUpdatedIso)}
              </span>
            )}
            <button
              type="button"
              onClick={() => void loadLive(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#1E293B] hover:border-[#546EE5] transition-colors disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
              />
              <span>Refresh Scores</span>
            </button>
          </div>
        </div>

        {/* Loading State */}
        {status === "loading" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-5">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-28 rounded-lg border border-[#E2E8F0] bg-white animate-pulse"
              />
            ))}
          </div>
        )}

        {/* API Error State */}
        {status === "error" && (
          <div className="mt-5 rounded-lg border border-[#D92D20]/30 bg-white p-4 flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-[#D92D20] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[#D92D20]">
                Unable to load live fixtures
              </p>
              <p className="text-xs text-[#64748B] mt-0.5">
                {errorMessage || "Please retry in a moment."}
              </p>
            </div>
          </div>
        )}

        {/* Empty Live State */}
        {status === "ok" && fixtures.length === 0 && (
          <div className="mt-5 rounded-lg border border-[#E2E8F0] bg-white p-5 text-center">
            <p className="text-sm font-semibold text-[#1E293B]">
              No live matches are in progress right now
            </p>
            <p className="text-xs text-[#64748B] mt-1">
              Browse the upcoming match schedule above to reserve matchday tickets.
            </p>
          </div>
        )}

        {/* Live Fixture Grid */}
        {status === "ok" && fixtures.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-5">
            {fixtures.slice(0, 9).map((match) => (
              <div
                key={match.id}
                className="rounded-lg border border-[#E2E8F0] bg-white p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] truncate">
                    <CompetitionLogo
                      src={match.competition.logo}
                      alt={match.competition.name}
                    />
                    <span className="truncate">{match.competition.name}</span>
                  </div>

                  <span className="inline-flex items-center gap-1 rounded-full bg-[#D92D20] px-2 py-0.5 text-[10px] font-bold text-white shrink-0">
                    <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                    LIVE{" "}
                    {match.elapsedMinutes
                      ? `${match.elapsedMinutes}'`
                      : match.statusShort}
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <TeamCrest
                        src={match.homeTeam.logo}
                        alt={match.homeTeam.name}
                        monogram={match.homeTeam.monogram}
                        size="sm"
                      />
                      <span className="text-sm font-semibold text-[#1E293B] truncate">
                        {match.homeTeam.name}
                      </span>
                    </div>
                    <span className="text-base font-bold text-[#1E293B]">
                      {match.goals.home ?? 0}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <TeamCrest
                        src={match.awayTeam.logo}
                        alt={match.awayTeam.name}
                        monogram={match.awayTeam.monogram}
                        size="sm"
                      />
                      <span className="text-sm font-semibold text-[#1E293B] truncate">
                        {match.awayTeam.name}
                      </span>
                    </div>
                    <span className="text-base font-bold text-[#1E293B]">
                      {match.goals.away ?? 0}
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#F1F5F9] flex items-center justify-between gap-2 text-[11px] text-[#64748B]">
                  <span className="truncate">{match.venue.name}</span>
                  <span className="shrink-0">
                    KO {formatKickoffTime(match.kickoffIso)} • Closed
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
