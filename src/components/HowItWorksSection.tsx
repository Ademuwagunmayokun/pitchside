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
      className="mx-auto max-w-6xl px-4 sm:px-6 py-12 scroll-mt-20"
    >
      <div className="mb-7">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1E293B]">
          How it works
        </h2>
        <p className="text-sm text-[#64748B] mt-1">
          Three straightforward steps from fixture selection to email e-ticket delivery.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {STEPS.map((step) => {
          const Icon = step.icon;
          return (
            <div
              key={step.number}
              className="rounded-lg border border-[#E2E8F0] bg-white p-6 flex flex-col justify-between gap-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-[#546EE5]">
                  {step.number}
                </span>
                <div className="h-9 w-9 rounded-md bg-[#F4F7FE] flex items-center justify-center">
                  <Icon className="h-4 w-4 text-[#546EE5]" />
                </div>
              </div>

              <div>
                <h3 className="text-base font-bold text-[#1E293B] mb-1.5">
                  {step.number} — {step.title}
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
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
