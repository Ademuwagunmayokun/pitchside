"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Clock,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Star,
  Ticket,
} from "lucide-react";
import { TOP_TOURS_AND_ACTIVITIES } from "@/config/tourism";
import { formatUsd, getTodayLagosDateKey } from "@/lib/format";
import { savePendingCheckout } from "@/lib/orders";

export default function ExperienceDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const expId = params?.id ?? "";

  const experience = useMemo(
    () => TOP_TOURS_AND_ACTIVITIES.find((item) => item.id === expId) ?? null,
    [expId]
  );

  const [selectedDate, setSelectedDate] = useState<string>(() =>
    getTodayLagosDateKey()
  );
  const [quantity, setQuantity] = useState<number>(2);

  if (!experience) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16">
        <div className="bg-white rounded-lg border border-[#E2E8F0] p-8 text-center space-y-4">
          <AlertCircle className="h-10 w-10 text-[#D92D20] mx-auto" />
          <h1 className="text-2xl font-bold text-[#1E293B]">
            Experience Not Found
          </h1>
          <p className="text-sm text-[#475569]">
            We could not find this tour or activity. Return to the homepage to browse
            all destinations and experiences.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded bg-[#546EE5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#445CD1] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    );
  }

  const totalPrice = experience.priceUsd * quantity;

  const handleBookExperience = () => {
    const kickoffIso = `${selectedDate || getTodayLagosDateKey()}T10:00:00Z`;
    savePendingCheckout({
      matchId: experience.id,
      matchTitle: experience.title,
      competitionName: `${experience.city} • ${experience.category}`,
      kickoffIso,
      venueName: experience.category,
      venueCity: experience.city,
      categoryId: "standard",
      categoryName: "Standard Pass",
      unitPriceUsd: experience.priceUsd,
      quantity,
    });
    router.push(`/checkout?exp=${encodeURIComponent(experience.id)}&qty=${quantity}`);
  };

  return (
    <div className="pb-14">
      <section className="bg-[#F4F7FE] border-b border-[#E2E8F0]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-10">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#546EE5] hover:underline mb-5"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Experiences &amp; Matches</span>
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-3">
              <span className="inline-block rounded-full bg-white border border-[#E2E8F0] px-3 py-1 text-xs font-semibold text-[#546EE5]">
                {experience.city} • {experience.category}
              </span>

              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#1E293B]">
                {experience.title}
              </h1>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#475569]">
                <span className="inline-flex items-center gap-1 font-semibold text-[#1E293B]">
                  <span>{experience.rating.toFixed(1)}</span>
                  <Star className="h-4 w-4 fill-[#F59E0B] text-[#F59E0B]" />
                  <span className="font-normal text-[#64748B]">
                    ({experience.reviewCount.toLocaleString("en-US")} reviews)
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-[#546EE5]" />
                  <span>{experience.duration}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-[#546EE5]" />
                  <span>{experience.city}</span>
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="aspect-[16/10] w-full overflow-hidden rounded-lg bg-[#E2E8F0]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={experience.image}
                  alt={experience.title}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6 pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-6">
            <div className="rounded-lg border border-[#E2E8F0] bg-white p-6 space-y-3">
              <h2 className="text-lg font-bold text-[#1E293B]">
                About this experience
              </h2>
              <p className="text-sm text-[#475569] leading-relaxed">
                {experience.description}
              </p>
            </div>

            <div className="rounded-lg border border-[#E2E8F0] bg-white p-6 space-y-3">
              <h2 className="text-lg font-bold text-[#1E293B]">
                What&apos;s included
              </h2>
              <ul className="space-y-2.5 text-sm text-[#475569]">
                {experience.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-[#546EE5] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-[0_4px_14px_rgba(15,23,42,0.06)] p-6 space-y-5">
              <div className="pb-4 border-b border-[#F1F5F9]">
                <span className="text-xs font-semibold text-[#546EE5]">
                  Booking Summary
                </span>
                <h3 className="text-lg font-bold text-[#1E293B] mt-1">
                  {experience.title}
                </h3>
              </div>

              <div className="space-y-4 text-sm">
                <div>
                  <label
                    htmlFor="exp-date-input"
                    className="block text-xs font-semibold text-[#1E293B] mb-1"
                  >
                    Preferred Date
                  </label>
                  <input
                    id="exp-date-input"
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full rounded border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B] focus:border-[#546EE5] focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[#64748B]">Price per Ticket</span>
                  <span className="font-semibold text-[#1E293B]">
                    {formatUsd(experience.priceUsd)}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[#64748B]">Guests / Tickets</span>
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
                onClick={handleBookExperience}
                className="w-full inline-flex items-center justify-center gap-2 rounded bg-[#546EE5] px-5 py-3 text-sm font-semibold text-white hover:bg-[#445CD1] transition-colors cursor-pointer"
              >
                <Ticket className="h-4 w-4" />
                <span>Proceed to Checkout</span>
              </button>

              <div className="flex items-start gap-2 text-xs text-[#64748B] leading-relaxed">
                <ShieldCheck className="h-4 w-4 text-[#546EE5] shrink-0 mt-0.5" />
                <span>
                  Payment is completed manually via Bitcoin (BTC). Your e-ticket is
                  emailed after verification.
                </span>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
