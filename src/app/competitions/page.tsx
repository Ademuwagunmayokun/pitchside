"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Globe, Search } from "lucide-react";
import { fetchLeagues } from "@/lib/api-football";
import type { ApiLeagueSummary, CompetitionFilterKey } from "@/types/football";
import { CompetitionLogo } from "@/components/TeamCrest";

const FEATURED_COMPETITIONS: Array<{
  name: string;
  country: string;
  filterKey: CompetitionFilterKey;
  logo: string;
  image: string;
  summary: string;
}> = [
  {
    name: "Premier League",
    country: "England",
    filterKey: "premier-league",
    logo: "https://a.espncdn.com/i/leaguelogos/soccer/500/23.png",
    image: "/images/match-premier.jpg",
    summary:
      "Iconic London, Manchester, and Merseyside fixtures with high weekend demand.",
  },
  {
    name: "Champions League",
    country: "Europe",
    filterKey: "champions-league",
    logo: "https://a.espncdn.com/i/leaguelogos/soccer/500/2.png",
    image: "/images/match-ucl.jpg",
    summary: "Floodlit European nights featuring Europe's biggest clubs.",
  },
  {
    name: "La Liga",
    country: "Spain",
    filterKey: "la-liga",
    logo: "https://a.espncdn.com/i/leaguelogos/soccer/500/15.png",
    image: "/images/match-derby.jpg",
    summary: "Madrid and Barcelona showdowns at Spain's cathedral stadiums.",
  },
  {
    name: "Serie A",
    country: "Italy",
    filterKey: "serie-a",
    logo: "https://a.espncdn.com/i/leaguelogos/soccer/500/12.png",
    image: "/images/match-derby.jpg",
    summary: "Tactical Italian derbies in Milan, Rome, and Turin.",
  },
  {
    name: "Bundesliga",
    country: "Germany",
    filterKey: "bundesliga",
    logo: "https://a.espncdn.com/i/leaguelogos/soccer/500/10.png",
    image: "/images/hero-stadium.jpg",
    summary: "Electric stadium atmospheres in Munich, Dortmund, and beyond.",
  },
  {
    name: "Other Competitions",
    country: "International",
    filterKey: "other",
    logo: "https://a.espncdn.com/i/leaguelogos/soccer/500/9.png",
    image: "/images/match-ucl.jpg",
    summary: "Ligue 1, Europa League, and global tournaments streamed live.",
  },
];

export default function CompetitionsPage() {
  const [apiLeagues, setApiLeagues] = useState<ApiLeagueSummary[]>([]);
  const [apiStatus, setApiStatus] = useState<"loading" | "ok" | "error">(
    "loading"
  );
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      const res = await fetchLeagues();
      if (!active) return;
      setApiLeagues(res.data);
      setApiStatus(res.status);
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  const filteredApiLeagues = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return apiLeagues;
    return apiLeagues.filter(
      (l) =>
        l.name.toLowerCase().includes(q) || l.country.toLowerCase().includes(q)
    );
  }, [apiLeagues, search]);

  return (
    <div className="pb-14">
      <section className="bg-[#09575c] text-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#2cc7a1]">
            Global Football Directory
          </span>
          <h1 className="font-display text-4xl sm:text-6xl font-bold uppercase tracking-tight mt-2">
            COMPETITIONS
          </h1>
          <p className="text-sm sm:text-base text-white/85 mt-2 max-w-2xl">
            Explore Europe&apos;s flagship domestic leagues and continental tournaments
            with real upcoming match schedules.
          </p>
        </div>
      </section>

      {/* Featured Competitions Grid */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-12">
        <h2 className="font-display text-3xl font-bold uppercase text-[#162223] mb-6">
          Flagship Competitions
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURED_COMPETITIONS.map((comp) => (
            <Link
              key={comp.filterKey}
              href={`/matches?comp=${comp.filterKey}`}
              className="group bg-white rounded-2xl border border-[#dfe3e3] overflow-hidden flex flex-col hover:border-[#09575c]/50 transition-all"
            >
              <div className="relative h-36 overflow-hidden bg-[#09575c]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={comp.image}
                  alt={comp.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white">
                  <div className="flex items-center gap-2">
                    <CompetitionLogo src={comp.logo} alt={comp.name} />
                    <span className="font-display text-2xl font-bold uppercase tracking-tight">
                      {comp.name}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#2cc7a1]">
                    {comp.country}
                  </span>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <p className="text-sm text-[#565c5d] leading-relaxed">
                  {comp.summary}
                </p>
                <div className="flex items-center justify-between pt-3 border-t border-[#efefef] text-xs font-semibold text-[#09575c]">
                  <span>Live schedule feed</span>
                  <span className="inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                    <span>View Matches</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Global Competition Directory */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-14">
        <div className="bg-white rounded-2xl border border-[#dfe3e3] p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#095c51] mb-1">
                <Globe className="h-4 w-4" />
                <span>Supported Leagues</span>
              </div>
              <h2 className="font-display text-3xl font-bold uppercase text-[#162223]">
                Global Competition Index
              </h2>
            </div>

            {apiStatus === "ok" && (
              <div className="relative w-full sm:w-72">
                <Search className="h-4 w-4 text-[#09575c] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter leagues or countries..."
                  className="w-full rounded-xl border border-[#dfe3e3] bg-[#f9fafa] pl-10 pr-4 py-2.5 text-sm text-[#162223] focus:border-[#09575c] focus:bg-white focus:outline-none"
                />
              </div>
            )}
          </div>

          {apiStatus === "loading" && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-16 rounded-xl bg-[#f7f8f8] border border-[#efefef] animate-pulse"
                />
              ))}
            </div>
          )}

          {apiStatus === "error" && (
            <div className="rounded-xl border border-[#c23b3b]/25 bg-[#c23b3b]/5 p-5 text-xs text-[#c23b3b]">
              Could not retrieve global leagues right now.
            </div>
          )}

          {apiStatus === "ok" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {filteredApiLeagues.map((league) => (
                <Link
                  key={league.id}
                  href={`/matches?comp=${league.filterKey}`}
                  className="flex items-center gap-3 rounded-xl border border-[#efefef] bg-[#fcfdfd] p-3 hover:border-[#09575c]/40 transition-colors"
                >
                  <CompetitionLogo src={league.logo} alt={league.name} />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#162223] truncate">
                      {league.name}
                    </p>
                    <p className="text-[11px] text-[#565c5d] truncate">
                      {league.country} • {league.season}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
