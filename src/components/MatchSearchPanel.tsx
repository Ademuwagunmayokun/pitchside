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
  elevated?: boolean;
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
  elevated = true,
}: MatchSearchPanelProps) {
  const hasFilters =
    searchQuery.trim().length > 0 || competition !== "all" || selectedDate.length > 0;

  return (
    <div
      className={`bg-white rounded-2xl border border-[#dfe3e3] p-5 sm:p-6 ${
        elevated ? "shadow-[0_14px_40px_rgba(9,87,92,0.10)]" : ""
      }`}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end"
      >
        {/* Team or Match Input */}
        <div className="md:col-span-5">
          <label
            htmlFor="match-search-input"
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#565c5d] mb-1.5"
          >
            Team, Match or Stadium
          </label>
          <div className="relative">
            <Search className="h-4 w-4 text-[#09575c] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="match-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchQueryChange(e.target.value)}
              placeholder="e.g. Arsenal, Real Madrid, San Siro..."
              className="w-full rounded-xl border border-[#dfe3e3] bg-[#f9fafa] pl-10 pr-4 py-3 text-sm text-[#162223] placeholder:text-[#868e8f] focus:border-[#09575c] focus:bg-white focus:outline-none transition-colors"
            />
          </div>
        </div>

        {/* Select Competition */}
        <div className="md:col-span-3">
          <label
            htmlFor="competition-select"
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#565c5d] mb-1.5"
          >
            Competition
          </label>
          <div className="relative">
            <Trophy className="h-4 w-4 text-[#09575c] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              id="competition-select"
              value={competition}
              onChange={(e) =>
                onCompetitionChange(e.target.value as CompetitionFilterKey)
              }
              className="w-full appearance-none rounded-xl border border-[#dfe3e3] bg-[#f9fafa] pl-10 pr-8 py-3 text-sm text-[#162223] focus:border-[#09575c] focus:bg-white focus:outline-none transition-colors"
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
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#565c5d] mb-1.5"
          >
            Match Date
          </label>
          <div className="relative">
            <Calendar className="h-4 w-4 text-[#09575c] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="match-date-input"
              type="date"
              value={selectedDate}
              onChange={(e) => onDateChange(e.target.value)}
              className="w-full rounded-xl border border-[#dfe3e3] bg-[#f9fafa] pl-10 pr-3 py-3 text-sm text-[#162223] focus:border-[#09575c] focus:bg-white focus:outline-none transition-colors"
            />
          </div>
        </div>

        {/* Search Button */}
        <div className="md:col-span-2 flex gap-2">
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#09575c] px-5 py-3 text-sm font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#095c51] cursor-pointer"
          >
            <Search className="h-4 w-4 text-[#2cc7a1]" />
            <span>Search</span>
          </button>
        </div>
      </form>

      {/* Trending Competition Chips */}
      <div className="mt-4 pt-4 border-t border-[#efefef] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#565c5d] mr-1">
            Trending:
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
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                  active
                    ? "bg-[#09575c] border-[#09575c] text-white"
                    : "bg-[#efefef]/60 border-[#dfe3e3] text-[#565c5d] hover:border-[#09575c]/50 hover:text-[#09575c]"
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
            className="inline-flex items-center gap-1 text-xs font-medium text-[#09575c] hover:text-[#095c51] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            <span>Clear filters</span>
          </button>
        )}
      </div>
    </div>
  );
}
