"use client";

import { Calendar, Search, Trophy, X } from "lucide-react";
import {
  COMPETITION_FILTER_OPTIONS,
  TRENDING_COMPETITIONS,
} from "@/config/business";
import type { CompetitionFilterKey } from "@/types/football";

interface MatchSearchPanelProps {
  searchQuery: string;
  competition: CompetitionFilterKey;
  selectedDate: string;
  onSearchQueryChange: (value: string) => void;
  onCompetitionChange: (value: CompetitionFilterKey) => void;
  onDateChange: (value: string) => void;
  onSubmit: () => void;
  onReset?: () => void;
  compactHero?: boolean;
}

export function MatchSearchPanel({
  searchQuery,
  competition,
  selectedDate,
  onSearchQueryChange,
  onCompetitionChange,
  onDateChange,
  onSubmit,
  onReset,
  compactHero = false,
}: MatchSearchPanelProps) {
  const hasFilters =
    searchQuery.trim().length > 0 ||
    competition !== "all" ||
    selectedDate.length > 0;

  if (compactHero) {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        className="bg-white rounded-md border border-[#E2E8F0] shadow-[0_4px_14px_rgba(15,23,42,0.08)] p-1.5 flex items-center gap-2 max-w-2xl"
      >
        <div className="relative flex-1 min-w-0">
          <Search className="h-4 w-4 text-[#546EE5] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="hero-match-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            placeholder="City or activity"
            className="w-full bg-transparent pl-9 pr-3 py-2.5 text-sm text-[#1E293B] placeholder:text-[#94A3B8] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="shrink-0 rounded bg-[#546EE5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#445CD1] transition-colors cursor-pointer"
        >
          Search
        </button>
      </form>
    );
  }

  return (
    <div className="bg-white rounded-md border border-[#E2E8F0] shadow-[0_4px_14px_rgba(15,23,42,0.06)] p-4 sm:p-5">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
      >
        {/* Team or Match Input */}
        <div className="md:col-span-5">
          <label
            htmlFor="match-search-input"
            className="block text-xs font-semibold text-[#1E293B] mb-1"
          >
            Team, Match or Stadium
          </label>
          <div className="relative">
            <Search className="h-4 w-4 text-[#546EE5] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="match-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchQueryChange(e.target.value)}
              placeholder="e.g. Arsenal, Real Madrid, San Siro..."
              className="w-full rounded border border-[#E2E8F0] bg-white pl-9 pr-3 py-2.5 text-sm text-[#1E293B] placeholder:text-[#94A3B8] focus:border-[#546EE5] focus:outline-none"
            />
          </div>
        </div>

        {/* Select Competition */}
        <div className="md:col-span-3">
          <label
            htmlFor="competition-select"
            className="block text-xs font-semibold text-[#1E293B] mb-1"
          >
            Competition
          </label>
          <div className="relative">
            <Trophy className="h-4 w-4 text-[#546EE5] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              id="competition-select"
              value={competition}
              onChange={(e) =>
                onCompetitionChange(e.target.value as CompetitionFilterKey)
              }
              className="w-full appearance-none rounded border border-[#E2E8F0] bg-white pl-9 pr-7 py-2.5 text-sm text-[#1E293B] focus:border-[#546EE5] focus:outline-none"
            >
              {COMPETITION_FILTER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Select Match Date */}
        <div className="md:col-span-2">
          <label
            htmlFor="match-date-input"
            className="block text-xs font-semibold text-[#1E293B] mb-1"
          >
            Match Date
          </label>
          <div className="relative">
            <Calendar className="h-4 w-4 text-[#546EE5] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="match-date-input"
              type="date"
              value={selectedDate}
              onChange={(e) => onDateChange(e.target.value)}
              className="w-full rounded border border-[#E2E8F0] bg-white pl-9 pr-2.5 py-2.5 text-sm text-[#1E293B] focus:border-[#546EE5] focus:outline-none"
            />
          </div>
        </div>

        {/* Search Button */}
        <div className="md:col-span-2">
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded bg-[#546EE5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#445CD1] transition-colors cursor-pointer"
          >
            <span>Search</span>
          </button>
        </div>
      </form>

      {/* Trending Competition Chips */}
      <div className="mt-3.5 pt-3.5 border-t border-[#F1F5F9] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[#64748B] mr-1">
            Popular:
          </span>
          {TRENDING_COMPETITIONS.map((chip) => {
            const active = competition === chip.filterKey;
            return (
              <button
                key={chip.filterKey}
                type="button"
                onClick={() => {
                  const next = active ? "all" : chip.filterKey;
                  onCompetitionChange(next);
                }}
                className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors cursor-pointer ${
                  active
                    ? "bg-[#546EE5] border-[#546EE5] text-white"
                    : "bg-[#F8FAFC] border-[#E2E8F0] text-[#475569] hover:border-[#546EE5] hover:text-[#546EE5]"
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        {hasFilters && onReset && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#546EE5] hover:underline cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            <span>Clear filters</span>
          </button>
        )}
      </div>
    </div>
  );
}
