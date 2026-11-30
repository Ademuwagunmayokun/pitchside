"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Clock,
  Lock,
  MapPin,
  Minus,
  Plus,
  Ticket,
} from "lucide-react";
import type {
  CheckoutSelection,
  LocalOrderRecord,
  NormalizedFixture,
  TicketCategoryId,
} from "@/types/football";
import { fetchFixtureById } from "@/lib/api-football";
import {
  formatKickoffTime,
  formatMatchDate,
  formatUsd,
} from "@/lib/format";
import {
  clearPendingCheckout,
  generateOrderReference,
  getPendingCheckout,
  saveLocalOrder,
} from "@/lib/orders";
import { ManualPaymentModal } from "@/components/ManualPaymentModal";
import { OrderConfirmationView } from "@/components/OrderConfirmationView";

function CheckoutInner() {
  const searchParams = useSearchParams();
  const matchParam = searchParams.get("match") ?? "";
  const categoryParam = (searchParams.get("category") as TicketCategoryId | null) ?? null;
  const qtyParam = Number(searchParams.get("qty") ?? "0");

  const [selection, setSelection] = useState<CheckoutSelection | null>(null);
  const [matchRecord, setMatchRecord] = useState<NormalizedFixture | null>(null);
  const [loadingSelection, setLoadingSelection] = useState(true);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<{
    fullName?: string;
    email?: string;
    phone?: string;
  }>({});

  const [activeOrder, setActiveOrder] = useState<LocalOrderRecord | null>(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<LocalOrderRecord | null>(null);

  useEffect(() => {
    let active = true;
    async function hydrateCheckout() {
      setLoadingSelection(true);
      const pending = getPendingCheckout();
      const targetMatchId = matchParam || pending?.matchId || "";

      if (targetMatchId) {
        const res = await fetchFixtureById(targetMatchId);
        if (!active) return;

        const resolvedMatch = res.data;
        if (
          resolvedMatch &&
          resolvedMatch.ticketsApproved &&
          resolvedMatch.ticketTiers.length > 0
        ) {
          setMatchRecord(resolvedMatch);
          const preferredCatId =
            categoryParam ??
            (pending?.matchId === resolvedMatch.id ? pending.categoryId : null) ??
            resolvedMatch.ticketTiers[0].id;
          const tier =
            resolvedMatch.ticketTiers.find((t) => t.id === preferredCatId) ??
            resolvedMatch.ticketTiers[0];
          const qty =
            qtyParam >= 1 && qtyParam <= 10
              ? qtyParam
              : pending?.matchId === resolvedMatch.id && pending.quantity >= 1
                ? pending.quantity
                : 2;

          setSelection({
            matchId: resolvedMatch.id,
            matchTitle: `${resolvedMatch.homeTeam.name} vs ${resolvedMatch.awayTeam.name}`,
            competitionName: resolvedMatch.competition.name,
            kickoffIso: resolvedMatch.kickoffIso,
            venueName: resolvedMatch.venue.name,
            venueCity: resolvedMatch.venue.city,
            categoryId: tier.id,
            categoryName: tier.name,
            unitPriceUsd: tier.priceUsd,
            quantity: qty,
          });
          setLoadingSelection(false);
          return;
        }
      }

      if (pending) {
        setSelection(pending);
      }

      setLoadingSelection(false);
    }

    void hydrateCheckout();
    return () => {
      active = false;
    };
  }, [matchParam, categoryParam, qtyParam]);

  const totalAmount = useMemo(() => {
    if (!selection) return 0;
    return selection.unitPriceUsd * selection.quantity;
  }, [selection]);

  const handleCategoryChange = (catId: TicketCategoryId) => {
    if (!selection || !matchRecord) return;
    const tier = matchRecord.ticketTiers.find((t) => t.id === catId);
    if (!tier) return;
    setSelection({
      ...selection,
      categoryId: tier.id,
      categoryName: tier.name,
      unitPriceUsd: tier.priceUsd,
    });
  };

  const handleQuantityChange = (nextQty: number) => {
    if (!selection) return;
    const clamped = Math.max(1, Math.min(10, nextQty));
    setSelection({
      ...selection,
      quantity: clamped,
    });
  };

  const validateForm = (): boolean => {
    const nextErrors: { fullName?: string; email?: string; phone?: string } = {};

    if (fullName.trim().length < 2) {
      nextErrors.fullName = "Please enter your full name.";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address for ticket delivery.";
    }

    const digitsOnly = phone.replace(/\D/g, "");
    if (digitsOnly.length < 7) {
      nextErrors.phone = "Please enter a valid phone or WhatsApp number.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleContinueToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selection) return;
    if (!validateForm()) return;

    const draftOrder: LocalOrderRecord = {
      reference: generateOrderReference(),
      createdAtIso: new Date().toISOString(),
      customerName: fullName.trim(),
      customerEmail: email.trim(),
      customerPhone: phone.trim(),
      matchId: selection.matchId,
      matchTitle: selection.matchTitle,
      competitionName: selection.competitionName,
      kickoffIso: selection.kickoffIso,
      venueDisplay: `${selection.venueName}, ${selection.venueCity}`,
      categoryId: selection.categoryId,
      categoryName: selection.categoryName,
      unitPriceUsd: selection.unitPriceUsd,
      quantity: selection.quantity,
      totalAmountUsd: totalAmount,
      status: "PENDING PAYMENT VERIFICATION",
    };

    setActiveOrder(draftOrder);
    setPaymentModalOpen(true);
  };

  const handleConfirmPaymentSubmitted = () => {
    if (!activeOrder) return;
    saveLocalOrder(activeOrder);
    clearPendingCheckout();
    window.dispatchEvent(new Event("pitchside-orders-updated"));
    setPaymentModalOpen(false);
    setConfirmedOrder(activeOrder);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (confirmedOrder) {
    return <OrderConfirmationView order={confirmedOrder} />;
  }

  if (loadingSelection) {
    return (
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-14">
        <div className="h-96 rounded-2xl bg-white border border-[#dfe3e3] animate-pulse" />
      </div>
    );
  }

  if (!selection) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16">
        <div className="bg-white rounded-2xl border border-[#dfe3e3] p-8 text-center space-y-4">
          <Ticket className="h-10 w-10 text-[#09575c] mx-auto" />
          <h1 className="font-display text-3xl font-bold uppercase text-[#162223]">
            No Ticket Selection Found
          </h1>
          <p className="text-sm text-[#565c5d]">
            Select an upcoming match and ticket tier before proceeding to checkout.
          </p>
          <Link
            href="/matches"
            className="inline-flex items-center gap-2 rounded-xl bg-[#09575c] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#095c51] transition-colors"
          >
            <span>Browse Matches</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <Link
        href={`/matches/${selection.matchId}`}
        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#09575c] hover:text-[#095c51] mb-6"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Match Details</span>
      </Link>

      <div className="mb-8">
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#095c51]">
          Step 2 of 3 • Attendee &amp; Order Review
        </span>
        <h1 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-[#162223] mt-1">
          TICKET CHECKOUT
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Customer Details Form */}
        <form
          onSubmit={handleContinueToPayment}
          noValidate
          className="lg:col-span-7 bg-white rounded-2xl border border-[#dfe3e3] p-6 sm:p-8 space-y-6"
        >
          <div>
            <h2 className="font-display text-2xl font-bold uppercase text-[#162223]">
              Attendee &amp; Delivery Details
            </h2>
            <p className="text-xs text-[#565c5d] mt-1">
              Your confirmed ticket PDF or QR code will be manually sent to the email
              address below after payment verification.
            </p>
          </div>

          <div className="space-y-4">
            {/* Full Name */}
            <div>
              <label
                htmlFor="checkout-full-name"
                className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#162223] mb-1.5"
              >
                Full Name *
              </label>
              <input
                id="checkout-full-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (errors.fullName) setErrors((p) => ({ ...p, fullName: undefined }));
                }}
                placeholder="e.g. Chinedu Okafor"
                className={`w-full rounded-xl border px-4 py-3 text-sm text-[#162223] focus:outline-none transition-colors ${
                  errors.fullName
                    ? "border-[#c23b3b] bg-[#c23b3b]/5"
                    : "border-[#dfe3e3] bg-[#f9fafa] focus:border-[#09575c] focus:bg-white"
                }`}
              />
              {errors.fullName && (
                <p className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-[#c23b3b]">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{errors.fullName}</span>
                </p>
              )}
            </div>

            {/* Email Address */}
            <div>
              <label
                htmlFor="checkout-email"
                className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#162223] mb-1.5"
              >
                Email Address (for ticket delivery) *
              </label>
              <input
                id="checkout-email"
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                }}
                placeholder="you@example.com"
                className={`w-full rounded-xl border px-4 py-3 text-sm text-[#162223] focus:outline-none transition-colors ${
                  errors.email
                    ? "border-[#c23b3b] bg-[#c23b3b]/5"
                    : "border-[#dfe3e3] bg-[#f9fafa] focus:border-[#09575c] focus:bg-white"
                }`}
              />
              {errors.email && (
                <p className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-[#c23b3b]">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{errors.email}</span>
                </p>
              )}
            </div>

            {/* Phone Number */}
            <div>
              <label
                htmlFor="checkout-phone"
                className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#162223] mb-1.5"
              >
                Phone / WhatsApp Number *
              </label>
              <input
                id="checkout-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (errors.phone) setErrors((p) => ({ ...p, phone: undefined }));
                }}
                placeholder="+234 800 000 0000"
                className={`w-full rounded-xl border px-4 py-3 text-sm text-[#162223] focus:outline-none transition-colors ${
                  errors.phone
                    ? "border-[#c23b3b] bg-[#c23b3b]/5"
                    : "border-[#dfe3e3] bg-[#f9fafa] focus:border-[#09575c] focus:bg-white"
                }`}
              />
              {errors.phone && (
                <p className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-[#c23b3b]">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{errors.phone}</span>
                </p>
              )}
            </div>
          </div>

          {/* Ticket Category & Quantity Adjustment */}
          {matchRecord && matchRecord.ticketTiers.length > 0 && (
            <div className="pt-4 border-t border-[#efefef] grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="checkout-category"
                  className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#162223] mb-1.5"
                >
                  Ticket Category
                </label>
                <select
                  id="checkout-category"
                  value={selection.categoryId}
                  onChange={(e) =>
                    handleCategoryChange(e.target.value as TicketCategoryId)
                  }
                  className="w-full rounded-xl border border-[#dfe3e3] bg-[#f9fafa] px-4 py-3 text-sm text-[#162223] focus:border-[#09575c] focus:bg-white focus:outline-none"
                >
                  {matchRecord.ticketTiers.map((tier) => (
                    <option key={tier.id} value={tier.id}>
                      {tier.name} — {formatUsd(tier.priceUsd)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#162223] mb-1.5">
                  Number of Tickets
                </span>
                <div className="inline-flex w-full items-center justify-between rounded-xl border border-[#dfe3e3] bg-[#f9fafa] px-2 py-1.5">
                  <button
                    type="button"
                    onClick={() => handleQuantityChange(selection.quantity - 1)}
                    aria-label="Decrease quantity"
                    className="p-2 text-[#09575c] hover:bg-white rounded-lg transition-colors cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="font-bold text-sm text-[#162223]">
                    {selection.quantity}{" "}
                    {selection.quantity === 1 ? "Ticket" : "Tickets"}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleQuantityChange(selection.quantity + 1)}
                    aria-label="Increase quantity"
                    className="p-2 text-[#09575c] hover:bg-white rounded-lg transition-colors cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#09575c] px-6 py-4 text-sm font-semibold uppercase tracking-wider text-white hover:bg-[#095c51] transition-colors cursor-pointer"
            >
              <Lock className="h-4 w-4 text-[#2cc7a1]" />
              <span>Continue to Payment</span>
            </button>
          </div>
        </form>

        {/* Order Summary Card */}
        <aside className="lg:col-span-5 bg-white rounded-2xl border border-[#dfe3e3] p-6 sm:p-7 space-y-5">
          <div className="pb-4 border-b border-[#efefef]">
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#095c51]">
              Order Summary
            </span>
            <h2 className="font-display text-2xl font-bold uppercase text-[#162223] mt-1">
              {selection.matchTitle}
            </h2>
            <p className="text-xs font-medium text-[#565c5d] mt-1">
              {selection.competitionName}
            </p>
          </div>

          <div className="space-y-2.5 text-xs text-[#565c5d]">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[#09575c]" />
              <span>{formatMatchDate(selection.kickoffIso)}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#09575c]" />
              <span>{formatKickoffTime(selection.kickoffIso)}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#09575c]" />
              <span>
                {selection.venueName}, {selection.venueCity}
              </span>
            </div>
          </div>

          <div className="pt-4 border-t border-[#efefef] space-y-2.5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-[#565c5d]">Ticket Category</span>
              <span className="font-semibold text-[#162223]">
                {selection.categoryName}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#565c5d]">Unit Price</span>
              <span className="font-semibold text-[#162223]">
                {formatUsd(selection.unitPriceUsd)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#565c5d]">Number of Tickets</span>
              <span className="font-semibold text-[#162223]">
                {selection.quantity}
              </span>
            </div>
          </div>

          <div className="pt-4 border-t border-[#dfe3e3] flex items-end justify-between">
            <div>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#565c5d]">
                Total Amount
              </span>
              <span className="text-[11px] text-[#565c5d]">
                No hidden processing fees
              </span>
            </div>
            <span className="font-display text-4xl font-bold text-[#09575c] leading-none">
              {formatUsd(totalAmount)}
            </span>
          </div>
        </aside>
      </div>

      {/* Manual Payment Modal */}
      {activeOrder && (
        <ManualPaymentModal
          order={activeOrder}
          isOpen={paymentModalOpen}
          onClose={() => setPaymentModalOpen(false)}
          onConfirmPaymentSubmitted={handleConfirmPaymentSubmitted}
        />
      )}
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 sm:px-6 py-14 text-sm text-[#565c5d]">
          Loading checkout...
        </div>
      }
    >
      <CheckoutInner />
    </Suspense>
  );
}
