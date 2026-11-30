"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Ticket,
} from "lucide-react";
import type { NormalizedFixture, TicketCategoryId } from "@/types/football";
import { fetchFixtureById } from "@/lib/api-football";
import {
  buildWhatsAppInquiryUrl,
  formatKickoffTime,
  formatMatchDateLong,
  formatUsd,
} from "@/lib/format";
import { savePendingCheckout } from "@/lib/orders";
import { CompetitionLogo, TeamCrest } from "@/components/TeamCrest";

export default function MatchDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const matchId = params?.id ?? "";

  const [match, setMatch] = useState<NormalizedFixture | null>(null);
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState("");

  const [selectedCategoryId, setSelectedCategoryId] =
    useState<TicketCategoryId>("standard");
  const [quantity, setQuantity] = useState<number>(2);

  useEffect(() => {
    let active = true;
    async function load() {
      setStatus("loading");
      const res = await fetchFixtureById(matchId);
      if (!active) return;

      if (res.status === "ok" && res.data) {
        setMatch(res.data);
        if (res.data.ticketTiers.length > 0) {
          setSelectedCategoryId(res.data.ticketTiers[0].id);
        }
        setStatus("ok");
      } else {
        setStatus("error");
        setErrorMessage(
          res.errorMessage ??
            "We could not load this match fixture. Please return to the matches list."
        );
      }
    }
    if (matchId) {
      void load();
    }
    return () => {
      active = false;
    };
  }, [matchId]);

  const selectedTier = useMemo(() => {
    if (!match || match.ticketTiers.length === 0) return null;
    return (
      match.ticketTiers.find((tier) => tier.id === selectedCategoryId) ??
      match.ticketTiers[0]
    );
  }, [match, selectedCategoryId]);

  const totalPrice = selectedTier ? selectedTier.priceUsd * quantity : 0;

  const handleProceedToCheckout = () => {
    if (!match || !selectedTier || !match.ticketsApproved) return;
    savePendingCheckout({
      matchId: match.id,
      matchTitle: `${match.homeTeam.name} vs ${match.awayTeam.name}`,
      competitionName: match.competition.name,
      kickoffIso: match.kickoffIso,
      venueName: match.venue.name,
      venueCity: match.venue.city,
      categoryId: selectedTier.id,
      categoryName: selectedTier.name,
      unitPriceUsd: selectedTier.priceUsd,
      quantity,
    });
    router.push(
      `/checkout?match=${encodeURIComponent(match.id)}&category=${encodeURIComponent(
        selectedTier.id
      )}&qty=${quantity}`
    );
  };

  if (status === "loading") {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 space-y-6">
        <div className="h-72 rounded-2xl bg-white border border-[#dfe3e3] animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-64 rounded-2xl bg-white border border-[#dfe3e3] animate-pulse" />
          <div className="h-64 rounded-2xl bg-white border border-[#dfe3e3] animate-pulse" />
        </div>
      </div>
    );
  }

  if (status === "error" || !match) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16">
        <div className="bg-white rounded-2xl border border-[#dfe3e3] p-8 text-center space-y-4">
          <AlertCircle className="h-10 w-10 text-[#c23b3b] mx-auto" />
          <h1 className="font-display text-3xl font-bold uppercase text-[#162223]">
            Match Not Found
          </h1>
          <p className="text-sm text-[#565c5d]">{errorMessage}</p>
          <Link
            href="/matches"
            className="inline-flex items-center gap-2 rounded-xl bg-[#09575c] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#095c51] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Matches</span>
          </Link>
        </div>
      </div>
    );
  }

  const matchTitle = `${match.homeTeam.name} vs ${match.awayTeam.name}`;
  const inquiryUrl = buildWhatsAppInquiryUrl(
    `Hello, I'm inquiring about ticket availability for ${matchTitle} (${match.competition.name}) on ${formatMatchDateLong(
      match.kickoffIso
    )}.`
  );

  return (
    <div className="pb-14">
      {/* Match Event Hero Banner */}
      <section className="relative bg-[#09575c] text-white overflow-hidden">
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={match.imageUrl}
            alt={match.venue.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#09575c] via-[#09575c]/80 to-black/45" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <Link
            href="/matches"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-white/85 hover:text-[#2cc7a1] transition-colors mb-6"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Upcoming Matches</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2.5 mb-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#162223]">
              <CompetitionLogo
                src={match.competition.logo}
                alt={match.competition.name}
              />
              <span>
                {match.competition.name} • {match.competition.country}
              </span>
            </span>

            {match.ticketsApproved && (
              <span className="rounded-full bg-[#2cc7a1] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#09575c]">
                Tickets Available
              </span>
            )}
          </div>

          {/* Teams Matchup Header */}
          <div className="flex flex-col md:flex-row md:items-center gap-5 md:gap-8">
            <div className="flex items-center gap-3.5">
              <TeamCrest
                src={match.homeTeam.logo}
                alt={match.homeTeam.name}
                monogram={match.homeTeam.monogram}
                accentColor={match.homeTeam.accentColor}
                size="lg"
              />
              <h1 className="font-display text-4xl sm:text-6xl font-bold uppercase tracking-tight leading-none">
                {match.homeTeam.name}
              </h1>
            </div>

            <span className="font-display text-2xl sm:text-3xl font-bold text-[#2cc7a1] uppercase">
              VS
            </span>

            <div className="flex items-center gap-3.5">
              <TeamCrest
                src={match.awayTeam.logo}
                alt={match.awayTeam.name}
                monogram={match.awayTeam.monogram}
                accentColor={match.awayTeam.accentColor}
                size="lg"
              />
              <h1 className="font-display text-4xl sm:text-6xl font-bold uppercase tracking-tight leading-none">
                {match.awayTeam.name}
              </h1>
            </div>
          </div>

          {/* Metadata Strip */}
          <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm text-white/90">
            <span className="inline-flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[#2cc7a1]" />
              <span>{formatMatchDateLong(match.kickoffIso)}</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#2cc7a1]" />
              <span>Kickoff {formatKickoffTime(match.kickoffIso)}</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#2cc7a1]" />
              <span>
                {match.venue.name}, {match.venue.city}, {match.venue.country}
              </span>
            </span>
          </div>
        </div>
      </section>

      {/* Main Event Body */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Description & Ticket Categories */}
          <div className="lg:col-span-8 space-y-8">
            {/* Match Description */}
            <div className="bg-white rounded-2xl border border-[#dfe3e3] p-6 sm:p-7 space-y-3">
              <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-[#162223]">
                Matchday Overview
              </h2>
              <p className="text-sm sm:text-base text-[#565c5d] leading-relaxed">
                {match.description}
              </p>
            </div>

            {/* Ticket Categories OR Discovery-Only Notice */}
            {match.ticketsApproved && match.ticketTiers.length > 0 ? (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                  <div>
                    <h2 className="font-display text-3xl font-bold uppercase tracking-tight text-[#162223]">
                      Select Ticket Category
                    </h2>
                    <p className="text-xs text-[#565c5d] mt-1">
                      Select your seating tier below. Ticket tiers and prices are
                      configurable in{" "}
                      <code className="rounded bg-white px-1.5 py-0.5 border border-[#dfe3e3]">
                        src/config/business.ts
                      </code>
                      .
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  {match.ticketTiers.map((tier) => {
                    const isSelected = selectedTier?.id === tier.id;
                    return (
                      <div
                        key={tier.id}
                        className={`bg-white rounded-2xl border p-6 transition-all ${
                          isSelected
                            ? "border-[#09575c] ring-2 ring-[#09575c]/15"
                            : "border-[#dfe3e3] hover:border-[#09575c]/40"
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-2.5">
                              <h3 className="font-display text-2xl font-bold uppercase text-[#162223]">
                                {tier.name}
                              </h3>
                              <span className="rounded-full bg-[#2cc7a1]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#09575c]">
                                {tier.availabilityLabel}
                              </span>
                            </div>
                            <p className="text-sm text-[#565c5d]">
                              {tier.description}
                            </p>
                          </div>

                          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0">
                            <div className="sm:text-right">
                              <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#565c5d]">
                                Per Ticket
                              </span>
                              <span className="font-display text-3xl font-bold text-[#09575c]">
                                {formatUsd(tier.priceUsd)}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() => setSelectedCategoryId(tier.id)}
                              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                                isSelected
                                  ? "bg-[#2cc7a1] text-[#09575c]"
                                  : "bg-[#09575c] text-white hover:bg-[#095c51]"
                              }`}
                            >
                              {isSelected ? (
                                <>
                                  <Check className="h-3.5 w-3.5" />
                                  <span>Selected</span>
                                </>
                              ) : (
                                <>
                                  <Ticket className="h-3.5 w-3.5" />
                                  <span>Select Ticket</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>

                        <ul className="mt-4 pt-4 border-t border-[#efefef] grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-[#565c5d]">
                          {tier.perks.map((perk) => (
                            <li key={perk} className="flex items-center gap-1.5">
                              <Check className="h-3.5 w-3.5 text-[#095c51] shrink-0" />
                              <span>{perk}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-[#dfe3e3] p-6 sm:p-8 space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full bg-[#09575c]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#09575c]">
                  <ShieldAlert className="h-4 w-4" />
                  <span>Event Discovery Only</span>
                </div>
                <h2 className="font-display text-3xl font-bold uppercase text-[#162223]">
                  Tickets Not Yet Listed For This Fixture
                </h2>
                <p className="text-sm text-[#565c5d] leading-relaxed">
                  {match.phase === "live" || match.phase === "completed"
                    ? "This match is currently in progress or already completed, so ticket orders are closed."
                    : "This fixture was discovered via API-Football and has not yet been manually approved with ticket allocations. Contact our concierge on WhatsApp to request availability."}
                </p>
                <a
                  href={inquiryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#09575c] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#095c51] transition-colors"
                >
                  <MessageCircle className="h-4 w-4 text-[#2cc7a1]" />
                  <span>Request Availability on WhatsApp</span>
                </a>
              </div>
            )}
          </div>

          {/* Right Column: Instant Order Summary & Quantity Selector */}
          <aside className="lg:col-span-4 lg:sticky lg:top-28">
            <div className="bg-white rounded-2xl border border-[#dfe3e3] p-6 space-y-5">
              <div className="pb-4 border-b border-[#efefef]">
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#095c51]">
                  Instant Selection Summary
                </span>
                <h3 className="font-display text-2xl font-bold uppercase text-[#162223] mt-1">
                  {matchTitle}
                </h3>
                <p className="text-xs text-[#565c5d] mt-1">
                  {match.venue.name} • {formatKickoffTime(match.kickoffIso)}
                </p>
              </div>

              {match.ticketsApproved && selectedTier ? (
                <>
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-[#565c5d]">Selected Category</span>
                      <span className="font-semibold text-[#162223]">
                        {selectedTier.name}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-[#565c5d]">Price per Ticket</span>
                      <span className="font-semibold text-[#162223]">
                        {formatUsd(selectedTier.priceUsd)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <span className="text-[#565c5d]">Quantity</span>
                      <div className="inline-flex items-center rounded-xl border border-[#dfe3e3] bg-[#f9fafa]">
                        <button
                          type="button"
                          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                          aria-label="Decrease ticket quantity"
                          className="p-2.5 text-[#09575c] hover:bg-[#efefef] rounded-l-xl transition-colors cursor-pointer"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="w-10 text-center font-bold text-[#162223]">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                          aria-label="Increase ticket quantity"
                          className="p-2.5 text-[#09575c] hover:bg-[#efefef] rounded-r-xl transition-colors cursor-pointer"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#efefef] flex items-end justify-between">
                    <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#565c5d]">
                      Total Amount
                    </span>
                    <span className="font-display text-4xl font-bold text-[#09575c] leading-none">
                      {formatUsd(totalPrice)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleProceedToCheckout}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#09575c] px-5 py-3.5 text-sm font-semibold uppercase tracking-wider text-white hover:bg-[#095c51] transition-colors cursor-pointer"
                  >
                    <Ticket className="h-4 w-4 text-[#2cc7a1]" />
                    <span>Proceed to Checkout</span>
                  </button>

                  <div className="flex items-start gap-2 text-[11px] text-[#565c5d] leading-relaxed">
                    <ShieldCheck className="h-4 w-4 text-[#095c51] shrink-0 mt-0.5" />
                    <span>
                      Payment is completed manually via Bitcoin (BTC) on the next step.
                      Tickets are dispatched via email after owner verification.
                    </span>
                  </div>
                </>
              ) : (
                <div className="text-xs text-[#565c5d] space-y-3">
                  <p>
                    Checkout is disabled because this fixture does not have an approved
                    ticket allocation.
                  </p>
                  <Link
                    href="/matches"
                    className="block text-center rounded-xl border border-[#dfe3e3] px-4 py-2.5 font-semibold uppercase tracking-wider text-[#09575c] hover:border-[#09575c]"
                  >
                    View Approved Matches
                  </Link>
                </div>
              )}
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
