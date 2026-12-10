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
      <section className="bg-[#F4F7FE] border-b border-[#E2E8F0] py-10 sm:py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#546EE5]">
            Global Football Directory
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1E293B] mt-1.5">
            Competitions
          </h1>
          <p className="text-sm sm:text-base text-[#475569] mt-2 max-w-2xl">
            Explore Europe&apos;s flagship domestic leagues and continental tournaments
            with real upcoming match schedules.
          </p>
        </div>
      </section>

      {/* Featured Competitions Grid */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pt-10">
        <h2 className="text-xl font-bold text-[#1E293B] mb-5">
          Flagship Competitions
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURED_COMPETITIONS.map((comp) => (
            <Link
              key={comp.filterKey}
              href={`/matches?comp=${comp.filterKey}`}
              className="group block"
            >
              <div className="aspect-[16/10] w-full overflow-hidden rounded-lg bg-[#F1F5F9]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={comp.image}
                  alt={comp.name}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>

              <div className="pt-3 space-y-1">
                <div className="flex items-center gap-2">
                  <CompetitionLogo src={comp.logo} alt={comp.name} />
                  <h3 className="text-base font-bold text-[#1E293B] group-hover:text-[#546EE5] transition-colors">
                    {comp.name}
                  </h3>
                  <span className="text-xs text-[#64748B]">• {comp.country}</span>
                </div>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  {comp.summary}
                </p>
                <span className="inline-flex items-center gap-1 pt-1 text-xs font-semibold text-[#546EE5]">
                  <span>View matches</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Global Competition Directory */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pt-12">
        <div className="rounded-lg border border-[#E2E8F0] bg-white p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#546EE5] mb-1">
                <Globe className="h-4 w-4" />
                <span>Supported Leagues</span>
              </div>
              <h2 className="text-xl font-bold text-[#1E293B]">
                Global Competition Index
              </h2>
            </div>

            {apiStatus === "ok" && (
              <div className="relative w-full sm:w-72">
                <Search className="h-4 w-4 text-[#546EE5] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter leagues or countries..."
                  className="w-full rounded border border-[#E2E8F0] bg-white pl-10 pr-4 py-2 text-sm text-[#1E293B] placeholder:text-[#94A3B8] focus:border-[#546EE5] focus:outline-none"
                />
              </div>
            )}
          </div>

          {apiStatus === "loading" && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-16 rounded bg-[#F8FAFC] border border-[#E2E8F0] animate-pulse"
                />
              ))}
            </div>
          )}

          {apiStatus === "error" && (
            <div className="rounded border border-[#D92D20]/30 bg-[#FEF2F2] p-5 text-xs text-[#D92D20]">
              Could not retrieve global leagues right now.
            </div>
          )}

          {apiStatus === "ok" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {filteredApiLeagues.map((league) => (
                <Link
                  key={league.id}
                  href={`/matches?comp=${league.filterKey}`}
                  className="flex items-center gap-3 rounded border border-[#E2E8F0] bg-[#F8FAFC] p-3 hover:border-[#546EE5] hover:bg-white transition-colors"
                >
                  <CompetitionLogo src={league.logo} alt={league.name} />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#1E293B] truncate">
                      {league.name}
                    </p>
                    <p className="text-[11px] text-[#64748B] truncate">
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
