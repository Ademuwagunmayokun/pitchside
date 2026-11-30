import Link from "next/link";
import { ArrowRight, Calendar, Clock, MapPin, ShieldAlert, Ticket } from "lucide-react";
import type { NormalizedFixture } from "@/types/football";
import { formatKickoffTime, formatMatchDate, formatUsd } from "@/lib/format";
import { CompetitionLogo, TeamCrest } from "@/components/TeamCrest";

interface MatchCardProps {
  match: NormalizedFixture;
}

export function MatchCard({ match }: MatchCardProps) {
  const startingPrice =
    match.ticketTiers.length > 0
      ? Math.min(...match.ticketTiers.map((tier) => tier.priceUsd))
      : null;

  return (
    <article className="group bg-white rounded-2xl border border-[#dfe3e3] overflow-hidden flex flex-col transition-all duration-200 hover:border-[#09575c]/45 hover:shadow-[0_10px_28px_rgba(9,87,92,0.08)]">
      {/* Editorial Stadium Photograph */}
      <div className="relative h-48 w-full overflow-hidden bg-[#09575c]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={match.imageUrl}
          alt={`${match.homeTeam.name} vs ${match.awayTeam.name} at ${match.venue.name}`}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

        {/* Top Badges */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#162223]">
            <CompetitionLogo
              src={match.competition.logo}
              alt={match.competition.name}
            />
            <span className="truncate max-w-[160px]">{match.competition.name}</span>
          </span>

          {match.ticketsApproved ? (
            <span className="rounded-full bg-[#2cc7a1] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#09575c]">
              Tickets Available
            </span>
          ) : (
            <span className="rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#565c5d]">
              Fixture Info
            </span>
          )}
        </div>

        {/* Bottom Venue Pill on Photo */}
        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2 text-white">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-white/95 truncate">
            <MapPin className="h-3.5 w-3.5 text-[#2cc7a1] shrink-0" />
            <span className="truncate">
              {match.venue.name}, {match.venue.city}
            </span>
          </div>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-5">
        <div className="space-y-4">
          {/* Date & Kickoff Time */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#565c5d]">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Calendar className="h-3.5 w-3.5 text-[#09575c]" />
              {formatMatchDate(match.kickoffIso)}
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#09575c]">
              <Clock className="h-3.5 w-3.5" />
              {formatKickoffTime(match.kickoffIso)}
            </span>
          </div>

          {/* Teams Matchup */}
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 py-2 border-y border-[#efefef]">
            <div className="flex items-center gap-2.5 min-w-0">
              <TeamCrest
                src={match.homeTeam.logo}
                alt={match.homeTeam.name}
                monogram={match.homeTeam.monogram}
                accentColor={match.homeTeam.accentColor}
              />
              <span className="font-display text-lg font-bold uppercase leading-tight text-[#162223] truncate">
                {match.homeTeam.name}
              </span>
            </div>

            <span className="text-[11px] font-bold uppercase tracking-widest text-[#8a9192] px-1">
              VS
            </span>

            <div className="flex items-center justify-end gap-2.5 min-w-0 text-right">
              <span className="font-display text-lg font-bold uppercase leading-tight text-[#162223] truncate">
                {match.awayTeam.name}
              </span>
              <TeamCrest
                src={match.awayTeam.logo}
                alt={match.awayTeam.name}
                monogram={match.awayTeam.monogram}
                accentColor={match.awayTeam.accentColor}
              />
            </div>
          </div>

          {/* Ticket Categories Summary */}
          {match.ticketsApproved && match.ticketTiers.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {match.ticketTiers.map((tier) => (
                <span
                  key={tier.id}
                  className="inline-flex items-center gap-1 rounded-md bg-[#efefef]/80 px-2 py-1 text-[11px] font-medium text-[#565c5d]"
                >
                  <span>{tier.name}</span>
                  <span className="text-[#09575c] font-semibold">
                    {formatUsd(tier.priceUsd)}
                  </span>
                </span>
              ))}
            </div>
          ) : (
            <div className="flex items-start gap-2 rounded-lg bg-[#f6f7f7] border border-[#e5e8e8] px-3 py-2 text-xs text-[#565c5d]">
              <ShieldAlert className="h-4 w-4 text-[#09575c] shrink-0 mt-0.5" />
              <span>
                Event discovered via API-Football. Tickets are not yet listed for this
                fixture.
              </span>
            </div>
          )}
        </div>

        {/* Footer Price + Action */}
        <div className="pt-2 flex items-center justify-between gap-3">
          {match.ticketsApproved && startingPrice !== null ? (
            <div>
              <span className="block text-[10px] uppercase tracking-[0.14em] text-[#565c5d] font-semibold">
                Starting from
              </span>
              <span className="font-display text-2xl font-bold text-[#09575c] leading-none">
                {formatUsd(startingPrice)}
              </span>
            </div>
          ) : (
            <div>
              <span className="block text-[10px] uppercase tracking-[0.14em] text-[#565c5d] font-semibold">
                Status
              </span>
              <span className="text-xs font-semibold text-[#565c5d]">
                Discovery Only
              </span>
            </div>
          )}

          {match.ticketsApproved ? (
            <Link
              href={`/matches/${match.id}`}
              className="inline-flex items-center gap-2 rounded-xl bg-[#09575c] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#095c51]"
            >
              <Ticket className="h-3.5 w-3.5 text-[#2cc7a1]" />
              <span>View Tickets</span>
            </Link>
          ) : (
            <Link
              href={`/matches/${match.id}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#dfe3e3] bg-white px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#09575c] transition-colors hover:border-[#09575c]"
            >
              <span>Fixture Info</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
