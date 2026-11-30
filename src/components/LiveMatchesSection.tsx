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
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
      <div className="bg-white rounded-2xl border border-[#dfe3e3] p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#efefef]">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#c23b3b]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#c23b3b] mb-3">
              <Radio className="h-3.5 w-3.5 animate-pulse" />
              <span>Live Match Tracker</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#162223]">
              LIVE MATCHES IN PROGRESS
            </h2>
            <p className="text-sm text-[#565c5d] mt-1.5 max-w-2xl">
              Live fixtures are streamed directly for real-time match tracking in
              Africa/Lagos (WAT). Ticket orders are closed once kickoff begins.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {lastUpdatedIso && status === "ok" && (
              <span className="text-xs text-[#565c5d]">
                Updated {formatTimestampLagos(lastUpdatedIso)}
              </span>
            )}
            <button
              type="button"
              onClick={() => void loadLive(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-2 rounded-xl border border-[#dfe3e3] bg-[#f9fafa] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#09575c] hover:border-[#09575c] transition-colors disabled:opacity-60 cursor-pointer"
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-6">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-32 rounded-xl border border-[#efefef] bg-[#f7f8f8] animate-pulse"
              />
            ))}
          </div>
        )}

        {/* API Error State */}
        {status === "error" && (
          <div className="mt-6 rounded-xl border border-[#c23b3b]/25 bg-[#c23b3b]/5 p-5 flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-[#c23b3b] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[#c23b3b]">
                Unable to load live fixtures
              </p>
              <p className="text-xs text-[#565c5d] mt-1">
                {errorMessage || "Please retry in a moment."}
              </p>
            </div>
          </div>
        )}

        {/* Empty Live State */}
        {status === "ok" && fixtures.length === 0 && (
          <div className="mt-6 rounded-xl border border-[#efefef] bg-[#f9fafa] p-6 text-center">
            <p className="text-sm font-semibold text-[#162223]">
              No live matches are in progress right now
            </p>
            <p className="text-xs text-[#565c5d] mt-1">
              Browse the upcoming match schedule above to reserve matchday tickets.
            </p>
          </div>
        )}

        {/* Live Fixture Grid */}
        {status === "ok" && fixtures.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-6">
            {fixtures.slice(0, 9).map((match) => (
              <div
                key={match.id}
                className="rounded-xl border border-[#dfe3e3] bg-[#fcfdfd] p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#565c5d] truncate">
                    <CompetitionLogo
                      src={match.competition.logo}
                      alt={match.competition.name}
                    />
                    <span className="truncate">{match.competition.name}</span>
                  </div>

                  <span className="inline-flex items-center gap-1 rounded-full bg-[#c23b3b] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shrink-0">
                    <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                    LIVE{" "}
                    {match.elapsedMinutes
                      ? `${match.elapsedMinutes}'`
                      : match.statusShort}
                  </span>
                </div>

                <div className="space-y-2 py-1">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <TeamCrest
                        src={match.homeTeam.logo}
                        alt={match.homeTeam.name}
                        monogram={match.homeTeam.monogram}
                        size="sm"
                      />
                      <span className="text-sm font-semibold text-[#162223] truncate">
                        {match.homeTeam.name}
                      </span>
                    </div>
                    <span className="font-display text-xl font-bold text-[#09575c]">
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
                      <span className="text-sm font-semibold text-[#162223] truncate">
                        {match.awayTeam.name}
                      </span>
                    </div>
                    <span className="font-display text-xl font-bold text-[#09575c]">
                      {match.goals.away ?? 0}
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#efefef] flex items-center justify-between gap-2 text-[11px] text-[#565c5d]">
                  <span className="truncate">{match.venue.name}</span>
                  <span className="shrink-0 font-medium">
                    KO {formatKickoffTime(match.kickoffIso)} • Sales Closed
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
