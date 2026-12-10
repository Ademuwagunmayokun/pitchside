"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight, Star } from "lucide-react";
import type { CompetitionFilterKey, NormalizedFixture } from "@/types/football";
import {
  CITY_GUIDES_LIST,
  CONCERT_SPOTLIGHT_CARDS,
  FOOTBALL_CLUB_SPOTLIGHT,
  QUICK_DESTINATIONS,
  TOP_TOURS_AND_ACTIVITIES,
} from "@/config/tourism";
import { formatUsd } from "@/lib/format";
import { MatchSearchPanel } from "@/components/MatchSearchPanel";
import { UpcomingMatchesExplorer } from "@/components/UpcomingMatchesExplorer";
import { LiveMatchesSection } from "@/components/LiveMatchesSection";
import { HowItWorksSection } from "@/components/HowItWorksSection";

export function HomeClient() {
  const [searchQuery, setSearchQuery] = useState("");
  const [competition, setCompetition] = useState<CompetitionFilterKey>("all");
  const [selectedDate, setSelectedDate] = useState("");
  const [loadedFixtures, setLoadedFixtures] = useState<NormalizedFixture[]>([]);

  const handleFixturesLoaded = useCallback((items: NormalizedFixture[]) => {
    setLoadedFixtures(items);
  }, []);

  // Dynamically count real upcoming matches per club when ESPN data loads
  const clubMatchCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const club of FOOTBALL_CLUB_SPOTLIGHT) {
      const q = club.searchQuery.toLowerCase();
      map[club.id] = loadedFixtures.filter(
        (f) =>
          f.homeTeam.name.toLowerCase().includes(q) ||
          f.awayTeam.name.toLowerCase().includes(q)
      ).length;
    }
    return map;
  }, [loadedFixtures]);

  // Filter the 8 tourism cards smoothly when user searches in hero bar
  const visibleTours = useMemo(() => {
    const featured = TOP_TOURS_AND_ACTIVITIES.slice(0, 8);
    const q = searchQuery.trim().toLowerCase();
    if (!q) return featured;
    const matched = TOP_TOURS_AND_ACTIVITIES.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );
    return matched.length > 0 ? matched.slice(0, 8) : featured;
  }, [searchQuery]);

  const handleReset = () => {
    setSearchQuery("");
    setCompetition("all");
    setSelectedDate("");
  };

  const handleHeroSearchSubmit = () => {
    const q = searchQuery.trim().toLowerCase();
    const isTourCity = ["new york", "rome", "vatican", "paris", "niagara"].some(
      (kw) => q.includes(kw)
    );
    const targetId = isTourCity ? "top-tours" : "upcoming-matches";
    document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      {/* 1. EXACT HELLOTICKETS LIGHT HERO */}
      <section className="bg-[#F4F7FE] py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-6">
          <div className="max-w-3xl space-y-2">
            <h1 className="text-3xl sm:text-[2.35rem] font-bold tracking-tight text-[#1E293B] leading-tight">
              Book tours, attractions and event tickets worldwide
            </h1>
            <p className="text-sm sm:text-base text-[#475569]">
              Discover the best things to do in hundreds of destinations
            </p>
          </div>

          <MatchSearchPanel
            searchQuery={searchQuery}
            competition={competition}
            selectedDate={selectedDate}
            onSearchQueryChange={setSearchQuery}
            onCompetitionChange={setCompetition}
            onDateChange={setSelectedDate}
            onSubmit={handleHeroSearchSubmit}
            onReset={handleReset}
            compactHero
          />
        </div>
      </section>

      {/* 2. EXACT 4-COLUMN QUICK DESTINATION STRIP */}
      <section className="bg-white border-b border-[#F1F5F9]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-7">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {QUICK_DESTINATIONS.map((dest) => (
              <button
                key={dest.id}
                type="button"
                onClick={() => {
                  setSearchQuery(dest.query);
                  document
                    .getElementById("top-tours")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
                className="flex items-center gap-3.5 text-left group cursor-pointer"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={dest.image}
                  alt={dest.city}
                  className="h-14 w-14 shrink-0 rounded-md object-cover"
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#546EE5] group-hover:underline truncate">
                    {dest.city}
                  </p>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    {dest.thingsToDoLabel}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. CONCERTS 4-COLUMN ROW (matching screenshot 2 top) */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pt-10 pb-2">
        <h2 className="text-xl font-bold tracking-tight text-[#1E293B] mb-5">
          Concerts
        </h2>

        <div className="relative">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {CONCERT_SPOTLIGHT_CARDS.map((card) => (
              <Link key={card.id} href={card.href} className="group block">
                <div className="aspect-[16/10] w-full overflow-hidden rounded-lg bg-[#F1F5F9]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={card.image}
                    alt={card.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <p className="mt-2.5 text-sm font-bold text-[#1E293B] group-hover:text-[#546EE5] transition-colors">
                  {card.title}
                </p>
                <p className="text-xs text-[#64748B] mt-0.5">{card.subtitle}</p>
              </Link>
            ))}
          </div>

          <Link
            href="/experiences/exp-concert-arena"
            aria-label="Browse all concerts"
            className="hidden lg:inline-flex items-center justify-center h-9 w-9 rounded-full bg-white border border-[#E2E8F0] shadow-md text-[#1E293B] hover:text-[#546EE5] absolute -right-4 top-[36%] -translate-y-1/2 transition-colors"
          >
            <ChevronRight className="h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* 4. FOOTBALL 4-COLUMN ROW (matching screenshot 2 bottom) */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pt-10 pb-2">
        <h2 className="text-xl font-bold tracking-tight text-[#1E293B] mb-5">
          Football
        </h2>

        <div className="relative">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FOOTBALL_CLUB_SPOTLIGHT.map((club) => {
              const liveCount = clubMatchCounts[club.id] ?? 0;
              return (
                <Link
                  key={club.id}
                  href={`/matches?q=${encodeURIComponent(club.searchQuery)}`}
                  className="group block"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden rounded-lg bg-[#F1F5F9]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={club.image}
                      alt={club.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <p className="mt-2.5 text-sm font-bold text-[#1E293B] group-hover:text-[#546EE5] transition-colors">
                    {club.title}
                  </p>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    {liveCount > 0 ? `${liveCount} upcoming` : club.fallbackGamesLabel}
                  </p>
                </Link>
              );
            })}
          </div>

          <Link
            href="/matches"
            aria-label="Browse all football matches"
            className="hidden lg:inline-flex items-center justify-center h-9 w-9 rounded-full bg-white border border-[#E2E8F0] shadow-md text-[#1E293B] hover:text-[#546EE5] absolute -right-4 top-[36%] -translate-y-1/2 transition-colors"
          >
            <ChevronRight className="h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* 5. TOP TOURS AND ACTIVITIES 8-CARD GRID (matching screenshot 3) */}
      <section
        id="top-tours"
        className="mx-auto max-w-6xl px-4 sm:px-6 pt-12 pb-4 scroll-mt-20"
      >
        <div className="flex items-center justify-between gap-4 mb-5">
          <h2 className="text-xl font-bold tracking-tight text-[#1E293B]">
            Top tours and activities
          </h2>
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="text-xs font-semibold text-[#546EE5] hover:underline cursor-pointer"
            >
              Show all
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-8">
          {visibleTours.map((tour) => (
            <Link
              key={tour.id}
              href={`/experiences/${tour.id}`}
              className="group block"
            >
              <div className="aspect-[16/10] w-full overflow-hidden rounded-lg bg-[#F1F5F9]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={tour.image}
                  alt={tour.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>

              <div className="pt-2.5 space-y-1">
                <p className="text-xs text-[#64748B] truncate">{tour.category}</p>
                <h3 className="text-sm font-bold text-[#1E293B] leading-snug group-hover:text-[#546EE5] transition-colors line-clamp-2">
                  {tour.title}
                </h3>

                {/* 5-Star Rating Row matching screenshot 3 */}
                <div className="flex items-center gap-1 text-xs text-[#64748B]">
                  <span className="font-semibold text-[#1E293B]">
                    {tour.rating.toFixed(1)}
                  </span>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((starIdx) => (
                      <Star
                        key={starIdx}
                        className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]"
                      />
                    ))}
                  </div>
                  <span>({tour.reviewCount.toLocaleString("en-US")} reviews)</span>
                </div>

                <p className="text-base font-bold text-[#1E293B] pt-0.5">
                  {formatUsd(tour.priceUsd)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 6. LIVE ONLINE UPCOMING FOOTBALL MATCHES */}
      <div id="upcoming-matches" className="scroll-mt-20">
        <UpcomingMatchesExplorer
          searchQuery={searchQuery}
          competition={competition}
          selectedDate={selectedDate}
          onCompetitionChange={setCompetition}
          onDateChange={setSelectedDate}
          onResetFilters={handleReset}
          onFixturesLoaded={handleFixturesLoaded}
          maxItems={8}
        />
      </div>

      {/* 7. EXACT BLACK CITY GUIDES SECTION (matching screenshot 4) */}
      <section className="bg-black text-white py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            City guides
          </h2>
          <p className="text-sm text-[#A1A1AA] mt-1 mb-7">
            Pitchside insider travel guides to the world&apos;s most amazing cities
          </p>

          <div className="relative">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {CITY_GUIDES_LIST.map((guide) => (
                <Link key={guide.id} href={guide.href} className="group block">
                  <div className="aspect-[4/4.1] w-full overflow-hidden rounded-lg bg-[#18181B]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={guide.image}
                      alt={guide.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <p className="mt-3 text-xs text-[#A1A1AA]">{guide.city}</p>
                  <h3 className="text-sm font-bold text-white mt-0.5 group-hover:text-[#546EE5] transition-colors">
                    {guide.title}
                  </h3>
                </Link>
              ))}
            </div>

            <Link
              href="/competitions"
              aria-label="Explore all destinations"
              className="hidden lg:inline-flex items-center justify-center h-9 w-9 rounded-full bg-white text-black shadow-md hover:bg-[#F4F7FE] absolute -right-4 top-[42%] -translate-y-1/2 transition-colors"
            >
              <ChevronRight className="h-5 w-5" />
            </Link>
          </div>

          <div className="mt-8">
            <Link
              href="/competitions"
              className="inline-block rounded border border-white/75 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/10 transition-colors"
            >
              Explore all destinations
            </Link>
          </div>
        </div>
      </section>

      {/* 8. LIVE FOOTBALL MATCH TRACKER & HOW IT WORKS */}
      <LiveMatchesSection />
      <HowItWorksSection />
    </>
  );
}
