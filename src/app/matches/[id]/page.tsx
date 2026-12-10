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
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 space-y-6">
        <div className="h-56 rounded-xl bg-[#F4F7FE] animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-64 rounded-xl bg-[#F8FAFC] animate-pulse" />
          <div className="h-64 rounded-xl bg-[#F8FAFC] animate-pulse" />
        </div>
      </div>
    );
  }

  if (status === "error" || !match) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16">
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-8 text-center space-y-4">
          <AlertCircle className="h-10 w-10 text-[#D92D20] mx-auto" />
          <h1 className="text-2xl font-bold text-[#1E293B]">Match Not Found</h1>
          <p className="text-sm text-[#475569]">{errorMessage}</p>
          <Link
            href="/matches"
            className="inline-flex items-center gap-2 rounded bg-[#546EE5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#445CD1] transition-colors"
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
      {/* Clean Light Match Header */}
      <section className="bg-[#F4F7FE] border-b border-[#E2E8F0]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-10">
          <Link
            href="/matches"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#546EE5] hover:underline mb-5"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Upcoming Matches</span>
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full bg-white border border-[#E2E8F0] px-3 py-1 text-xs font-semibold text-[#1E293B]">
                  <CompetitionLogo
                    src={match.competition.logo}
                    alt={match.competition.name}
                  />
                  <span>
                    {match.competition.name} • {match.competition.country}
                  </span>
                </span>
              </div>

              {/* Teams Matchup Header */}
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-3">
                  <TeamCrest
                    src={match.homeTeam.logo}
                    alt={match.homeTeam.name}
                    monogram={match.homeTeam.monogram}
                    accentColor={match.homeTeam.accentColor}
                    size="lg"
                  />
                  <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#1E293B]">
                    {match.homeTeam.name}
                  </h1>
                </div>

                <span className="text-lg font-bold text-[#64748B]">vs</span>

                <div className="flex items-center gap-3">
                  <TeamCrest
                    src={match.awayTeam.logo}
                    alt={match.awayTeam.name}
                    monogram={match.awayTeam.monogram}
                    accentColor={match.awayTeam.accentColor}
                    size="lg"
                  />
                  <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#1E293B]">
                    {match.awayTeam.name}
                  </h1>
                </div>
              </div>

              {/* Metadata Strip */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#475569] pt-1">
                <span className="inline-flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#546EE5]" />
                  <span>{formatMatchDateLong(match.kickoffIso)}</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <Clock className="h-4 w-4 text-[#546EE5]" />
                  <span>Kickoff {formatKickoffTime(match.kickoffIso)}</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#546EE5]" />
                  <span>
                    {match.venue.name}, {match.venue.city}
                  </span>
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="aspect-[16/10] w-full overflow-hidden rounded-lg bg-[#E2E8F0]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={match.imageUrl}
                  alt={match.venue.name}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Event Body */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Description & Ticket Categories */}
          <div className="lg:col-span-8 space-y-6">
            <div className="rounded-lg border border-[#E2E8F0] bg-white p-6 space-y-2">
              <h2 className="text-lg font-bold text-[#1E293B]">
                Matchday Overview
              </h2>
              <p className="text-sm text-[#475569] leading-relaxed">
                {match.description}
              </p>
            </div>

            {match.ticketsApproved && match.ticketTiers.length > 0 ? (
              <div className="space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-[#1E293B]">
                    Select Ticket Category
                  </h2>
                  <p className="text-xs text-[#64748B] mt-1">
                    Select your preferred seating tier below.
                  </p>
                </div>

                <div className="space-y-3.5">
                  {match.ticketTiers.map((tier) => {
                    const isSelected = selectedTier?.id === tier.id;
                    return (
                      <div
                        key={tier.id}
                        className={`bg-white rounded-lg border p-5 transition-all ${
                          isSelected
                            ? "border-[#546EE5] ring-2 ring-[#546EE5]/15"
                            : "border-[#E2E8F0] hover:border-[#CBD5E1]"
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2.5">
                              <h3 className="text-lg font-bold text-[#1E293B]">
                                {tier.name}
                              </h3>
                              <span className="rounded-full bg-[#F4F7FE] px-2.5 py-0.5 text-[11px] font-semibold text-[#546EE5]">
                                {tier.availabilityLabel}
                              </span>
                            </div>
                            <p className="text-sm text-[#475569]">
                              {tier.description}
                            </p>
                          </div>

                          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0">
                            <div className="sm:text-right">
                              <span className="block text-xs text-[#64748B]">
                                Per Ticket
                              </span>
                              <span className="text-2xl font-bold text-[#1E293B]">
                                {formatUsd(tier.priceUsd)}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() => setSelectedCategoryId(tier.id)}
                              className={`inline-flex items-center gap-1.5 rounded px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                                isSelected
                                  ? "bg-[#1E293B] text-white"
                                  : "bg-[#546EE5] text-white hover:bg-[#445CD1]"
                              }`}
                            >
                              {isSelected ? (
                                <>
                                  <Check className="h-4 w-4" />
                                  <span>Selected</span>
                                </>
                              ) : (
                                <>
                                  <Ticket className="h-4 w-4" />
                                  <span>Select Ticket</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>

                        <ul className="mt-4 pt-3.5 border-t border-[#F1F5F9] grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-[#475569]">
                          {tier.perks.map((perk) => (
                            <li key={perk} className="flex items-center gap-1.5">
                              <Check className="h-3.5 w-3.5 text-[#546EE5] shrink-0" />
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
              <div className="bg-white rounded-lg border border-[#E2E8F0] p-6 sm:p-8 space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full bg-[#F4F7FE] px-3 py-1 text-xs font-semibold text-[#546EE5]">
                  <ShieldAlert className="h-4 w-4" />
                  <span>Event Discovery Only</span>
                </div>
                <h2 className="text-xl font-bold text-[#1E293B]">
                  Tickets Not Yet Listed For This Fixture
                </h2>
                <p className="text-sm text-[#475569] leading-relaxed">
                  {match.phase === "live" || match.phase === "completed"
                    ? "This match is currently in progress or already completed, so ticket orders are closed."
                    : "This fixture does not currently have ticket allocations listed. Contact our concierge on WhatsApp to request availability."}
                </p>
                <a
                  href={inquiryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded bg-[#546EE5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#445CD1] transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Request Availability on WhatsApp</span>
                </a>
              </div>
            )}
          </div>

          {/* Right Column: Instant Order Summary & Quantity Selector */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-[0_4px_14px_rgba(15,23,42,0.06)] p-6 space-y-5">
              <div className="pb-4 border-b border-[#F1F5F9]">
                <span className="text-xs font-semibold text-[#546EE5]">
                  Booking Summary
                </span>
                <h3 className="text-lg font-bold text-[#1E293B] mt-1">
                  {matchTitle}
                </h3>
                <p className="text-xs text-[#64748B] mt-1">
                  {match.venue.name} • {formatKickoffTime(match.kickoffIso)}
                </p>
              </div>

              {match.ticketsApproved && selectedTier ? (
                <>
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-[#64748B]">Selected Category</span>
                      <span className="font-semibold text-[#1E293B]">
                        {selectedTier.name}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-[#64748B]">Price per Ticket</span>
                      <span className="font-semibold text-[#1E293B]">
                        {formatUsd(selectedTier.priceUsd)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <span className="text-[#64748B]">Quantity</span>
                      <div className="inline-flex items-center rounded border border-[#E2E8F0] bg-[#F8FAFC]">
                        <button
                          type="button"
                          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                          aria-label="Decrease ticket quantity"
                          className="p-2 text-[#1E293B] hover:bg-white rounded-l transition-colors cursor-pointer"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="w-10 text-center font-bold text-[#1E293B]">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                          aria-label="Increase ticket quantity"
                          className="p-2 text-[#1E293B] hover:bg-white rounded-r transition-colors cursor-pointer"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#F1F5F9] flex items-end justify-between">
                    <span className="text-xs font-semibold text-[#64748B]">
                      Total Amount
                    </span>
                    <span className="text-3xl font-bold text-[#1E293B] leading-none">
                      {formatUsd(totalPrice)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleProceedToCheckout}
                    className="w-full inline-flex items-center justify-center gap-2 rounded bg-[#546EE5] px-5 py-3 text-sm font-semibold text-white hover:bg-[#445CD1] transition-colors cursor-pointer"
                  >
                    <Ticket className="h-4 w-4" />
                    <span>Proceed to Checkout</span>
                  </button>

                  <div className="flex items-start gap-2 text-xs text-[#64748B] leading-relaxed">
                    <ShieldCheck className="h-4 w-4 text-[#546EE5] shrink-0 mt-0.5" />
                    <span>
                      Payment is completed manually via Bitcoin (BTC) on the next step.
                      Tickets are dispatched via email after owner verification.
                    </span>
                  </div>
                </>
              ) : (
                <div className="text-xs text-[#64748B] space-y-3">
                  <p>
                    Checkout is disabled because this fixture does not have an approved
                    ticket allocation.
                  </p>
                  <Link
                    href="/matches"
                    className="block text-center rounded border border-[#E2E8F0] px-4 py-2.5 font-semibold text-[#1E293B] hover:border-[#546EE5]"
                  >
                    View Available Matches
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
