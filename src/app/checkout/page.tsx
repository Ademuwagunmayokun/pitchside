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
import { TOP_TOURS_AND_ACTIVITIES } from "@/config/tourism";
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
  const expParam = searchParams.get("exp") ?? "";
  const categoryParam =
    (searchParams.get("category") as TicketCategoryId | null) ?? null;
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
  const [confirmedOrder, setConfirmedOrder] =
    useState<LocalOrderRecord | null>(null);

  useEffect(() => {
    let active = true;
    async function hydrateCheckout() {
      setLoadingSelection(true);
      const pending = getPendingCheckout();

      // Handle tourism experience / concert booking
      if (expParam) {
        const exp = TOP_TOURS_AND_ACTIVITIES.find((e) => e.id === expParam);
        if (exp) {
          const qty =
            qtyParam >= 1 && qtyParam <= 10
              ? qtyParam
              : pending?.matchId === exp.id
                ? pending.quantity
                : 2;
          setSelection({
            matchId: exp.id,
            matchTitle: exp.title,
            competitionName: `${exp.city} • ${exp.category}`,
            kickoffIso:
              pending?.matchId === exp.id
                ? pending.kickoffIso
                : new Date().toISOString(),
            venueName: exp.category,
            venueCity: exp.city,
            categoryId: "standard",
            categoryName: "Standard Pass",
            unitPriceUsd: exp.priceUsd,
            quantity: qty,
          });
          setLoadingSelection(false);
          return;
        }
      }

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
  }, [matchParam, expParam, categoryParam, qtyParam]);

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
    const nextErrors: { fullName?: string; email?: string; phone?: string } =
      {};

    if (fullName.trim().length < 2) {
      nextErrors.fullName = "Please enter your full name.";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      nextErrors.email =
        "Please enter a valid email address for ticket delivery.";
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

  const handleConfirmPaymentSubmitted = async () => {
    if (!activeOrder) return;
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(activeOrder),
      });
      if (!response.ok) throw new Error("Unable to submit order");
    } catch (error) {
      console.error(error);
      window.alert("Your order could not be sent to the server. Please try again.");
      return;
    }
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
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12">
        <div className="h-96 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] animate-pulse" />
      </div>
    );
  }

  if (!selection) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16">
        <div className="bg-white rounded-lg border border-[#E2E8F0] p-8 text-center space-y-4">
          <Ticket className="h-10 w-10 text-[#546EE5] mx-auto" />
          <h1 className="text-2xl font-bold text-[#1E293B]">
            No Ticket Selection Found
          </h1>
          <p className="text-sm text-[#475569]">
            Select an upcoming match and ticket tier before proceeding to checkout.
          </p>
          <Link
            href="/matches"
            className="inline-flex items-center gap-2 rounded bg-[#546EE5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#445CD1] transition-colors"
          >
            <span>Browse Matches</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-12">
      <Link
        href={
          selection.matchId.startsWith("exp-")
            ? `/experiences/${selection.matchId}`
            : `/matches/${selection.matchId}`
        }
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#546EE5] hover:underline mb-6"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>
          {selection.matchId.startsWith("exp-")
            ? "Back to Experience Details"
            : "Back to Match Details"}
        </span>
      </Link>

      <div className="mb-8">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#546EE5]">
          Step 2 of 3 • Attendee &amp; Order Review
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1E293B] mt-1">
          Ticket Checkout
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Customer Details Form */}
        <form
          onSubmit={handleContinueToPayment}
          noValidate
          className="lg:col-span-7 bg-white rounded-lg border border-[#E2E8F0] p-6 sm:p-8 space-y-6"
        >
          <div>
            <h2 className="text-xl font-bold text-[#1E293B]">
              Attendee &amp; Delivery Details
            </h2>
            <p className="text-xs text-[#64748B] mt-1">
              Your confirmed ticket PDF or QR code will be manually sent to the email
              address below after payment verification.
            </p>
          </div>

          <div className="space-y-4">
            {/* Full Name */}
            <div>
              <label
                htmlFor="checkout-full-name"
                className="block text-xs font-semibold text-[#1E293B] mb-1.5"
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
                  if (errors.fullName)
                    setErrors((p) => ({ ...p, fullName: undefined }));
                }}
                placeholder="e.g. Jordan Rivera"
                className={`w-full rounded border px-3.5 py-2.5 text-sm text-[#1E293B] placeholder:text-[#94A3B8] focus:outline-none transition-colors ${
                  errors.fullName
                    ? "border-[#D92D20] bg-[#FEF2F2]"
                    : "border-[#E2E8F0] bg-white focus:border-[#546EE5]"
                }`}
              />
              {errors.fullName && (
                <p className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-[#D92D20]">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{errors.fullName}</span>
                </p>
              )}
            </div>

            {/* Email Address */}
            <div>
              <label
                htmlFor="checkout-email"
                className="block text-xs font-semibold text-[#1E293B] mb-1.5"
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
                className={`w-full rounded border px-3.5 py-2.5 text-sm text-[#1E293B] placeholder:text-[#94A3B8] focus:outline-none transition-colors ${
                  errors.email
                    ? "border-[#D92D20] bg-[#FEF2F2]"
                    : "border-[#E2E8F0] bg-white focus:border-[#546EE5]"
                }`}
              />
              {errors.email && (
                <p className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-[#D92D20]">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{errors.email}</span>
                </p>
              )}
            </div>

            {/* Phone Number */}
            <div>
              <label
                htmlFor="checkout-phone"
                className="block text-xs font-semibold text-[#1E293B] mb-1.5"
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
                placeholder="+1 (555) 000-0000"
                className={`w-full rounded border px-3.5 py-2.5 text-sm text-[#1E293B] placeholder:text-[#94A3B8] focus:outline-none transition-colors ${
                  errors.phone
                    ? "border-[#D92D20] bg-[#FEF2F2]"
                    : "border-[#E2E8F0] bg-white focus:border-[#546EE5]"
                }`}
              />
              {errors.phone && (
                <p className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-[#D92D20]">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{errors.phone}</span>
                </p>
              )}
            </div>
          </div>

          {/* Ticket Category & Quantity Adjustment */}
          {matchRecord && matchRecord.ticketTiers.length > 0 && (
            <div className="pt-4 border-t border-[#F1F5F9] grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="checkout-category"
                  className="block text-xs font-semibold text-[#1E293B] mb-1.5"
                >
                  Ticket Category
                </label>
                <select
                  id="checkout-category"
                  value={selection.categoryId}
                  onChange={(e) =>
                    handleCategoryChange(e.target.value as TicketCategoryId)
                  }
                  className="w-full rounded border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#1E293B] focus:border-[#546EE5] focus:outline-none"
                >
                  {matchRecord.ticketTiers.map((tier) => (
                    <option key={tier.id} value={tier.id}>
                      {tier.name} — {formatUsd(tier.priceUsd)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#1E293B] mb-1.5">
                  Number of Tickets
                </span>
                <div className="inline-flex w-full items-center justify-between rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1">
                  <button
                    type="button"
                    onClick={() => handleQuantityChange(selection.quantity - 1)}
                    aria-label="Decrease quantity"
                    className="p-2 text-[#1E293B] hover:bg-white rounded transition-colors cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="font-bold text-sm text-[#1E293B]">
                    {selection.quantity}{" "}
                    {selection.quantity === 1 ? "Ticket" : "Tickets"}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleQuantityChange(selection.quantity + 1)}
                    aria-label="Increase quantity"
                    className="p-2 text-[#1E293B] hover:bg-white rounded transition-colors cursor-pointer"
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
              className="w-full inline-flex items-center justify-center gap-2 rounded bg-[#546EE5] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#445CD1] transition-colors cursor-pointer"
            >
              <Lock className="h-4 w-4" />
              <span>Continue to Payment</span>
            </button>
          </div>
        </form>

        {/* Order Summary Card */}
        <aside className="lg:col-span-5 bg-white rounded-lg border border-[#E2E8F0] shadow-[0_4px_14px_rgba(15,23,42,0.05)] p-6 sm:p-7 space-y-5">
          <div className="pb-4 border-b border-[#F1F5F9]">
            <span className="text-xs font-semibold text-[#546EE5]">
              Order Summary
            </span>
            <h2 className="text-xl font-bold text-[#1E293B] mt-1">
              {selection.matchTitle}
            </h2>
            <p className="text-xs font-medium text-[#64748B] mt-1">
              {selection.competitionName}
            </p>
          </div>

          <div className="space-y-2.5 text-xs text-[#475569]">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[#546EE5]" />
              <span>{formatMatchDate(selection.kickoffIso)}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#546EE5]" />
              <span>{formatKickoffTime(selection.kickoffIso)}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#546EE5]" />
              <span>
                {selection.venueName}, {selection.venueCity}
              </span>
            </div>
          </div>

          <div className="pt-4 border-t border-[#F1F5F9] space-y-2.5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-[#64748B]">Ticket Category</span>
              <span className="font-semibold text-[#1E293B]">
                {selection.categoryName}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#64748B]">Unit Price</span>
              <span className="font-semibold text-[#1E293B]">
                {formatUsd(selection.unitPriceUsd)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#64748B]">Number of Tickets</span>
              <span className="font-semibold text-[#1E293B]">
                {selection.quantity}
              </span>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E2E8F0] flex items-end justify-between">
            <div>
              <span className="block text-xs font-semibold text-[#64748B]">
                Total Amount
              </span>
              <span className="text-xs text-[#94A3B8]">
                No hidden processing fees
              </span>
            </div>
            <span className="text-3xl font-bold text-[#1E293B] leading-none">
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
        <div className="mx-auto max-w-5xl px-4 sm:px-6 py-14 text-sm text-[#64748B]">
          Loading checkout...
        </div>
      }
    >
      <CheckoutInner />
    </Suspense>
  );
}
