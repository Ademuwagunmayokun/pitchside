import { CalendarSearch, MailCheck, TicketCheck } from "lucide-react";

const STEPS = [
  {
    number: "01",
    title: "Find Your Match",
    description:
      "Discover upcoming matches across top international competitions and select your preferred event.",
    icon: CalendarSearch,
  },
  {
    number: "02",
    title: "Choose Your Ticket",
    description:
      "Compare Standard, Premium, and VIP tiers, select your ticket category, and pick your exact quantity.",
    icon: TicketCheck,
  },
  {
    number: "03",
    title: "Pay and Receive Your Ticket",
    description:
      "Send Bitcoin (BTC) to the displayed wallet address, confirm via WhatsApp, and receive your ticket by email after manual verification.",
    icon: MailCheck,
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 scroll-mt-24"
    >
      <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#095c51]">
            Simple Manual Booking Flow
          </span>
          <h2 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-[#162223] mt-1">
            HOW IT WORKS
          </h2>
        </div>
        <p className="text-sm text-[#565c5d] max-w-md">
          No complicated gateways. Reserve your matchday allocation, pay directly to
          the configured BTC wallet, and have your verified ticket delivered personally to
          your inbox.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {STEPS.map((step) => {
          const Icon = step.icon;
          return (
            <div
              key={step.number}
              className="bg-white rounded-2xl border border-[#dfe3e3] p-7 flex flex-col justify-between gap-6 transition-colors hover:border-[#09575c]/40"
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-4xl font-bold text-[#09575c]/25">
                  {step.number}
                </span>
                <div className="h-11 w-11 rounded-xl bg-[#09575c]/8 flex items-center justify-center">
                  <Icon className="h-5 w-5 text-[#09575c]" />
                </div>
              </div>

              <div>
                <h3 className="font-display text-2xl font-bold uppercase tracking-tight text-[#162223] mb-2">
                  {step.number} — {step.title}
                </h3>
                <p className="text-sm text-[#565c5d] leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
