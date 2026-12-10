import Link from "next/link";
import type { NormalizedFixture } from "@/types/football";
import { formatKickoffTime, formatMatchDate, formatUsd } from "@/lib/format";

interface MatchCardProps {
  match: NormalizedFixture;
}

export function MatchCard({ match }: MatchCardProps) {
  const startingPrice =
    match.ticketTiers.length > 0
      ? Math.min(...match.ticketTiers.map((tier) => tier.priceUsd))
      : null;

  return (
    <Link
      href={`/matches/${match.id}`}
      className="group block focus:outline-none"
    >
      {/* Clean Borderless Image matching Hellotickets screenshot */}
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-[#F1F5F9]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={match.imageUrl}
          alt={`${match.homeTeam.name} vs ${match.awayTeam.name} at ${match.venue.name}`}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>

      {/* Clean Minimal Typography Below Image (no box border, no clutter) */}
      <div className="pt-2.5 space-y-1">
        <p className="text-xs text-[#64748B] truncate">
          {match.competition.name} • {match.venue.name}
        </p>

        <h3 className="text-sm font-bold text-[#1E293B] leading-snug group-hover:text-[#546EE5] transition-colors line-clamp-2">
          {match.homeTeam.name} vs {match.awayTeam.name}
        </h3>

        <p className="text-xs text-[#64748B]">
          {formatMatchDate(match.kickoffIso)} • {formatKickoffTime(match.kickoffIso)}
        </p>

        <div className="pt-0.5">
          {match.ticketsApproved && startingPrice !== null ? (
            <span className="text-base font-bold text-[#1E293B]">
              {formatUsd(startingPrice)}
            </span>
          ) : (
            <span className="text-xs font-semibold text-[#64748B]">
              Fixture Info
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
