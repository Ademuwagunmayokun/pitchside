import Link from "next/link";
import { BUSINESS_CONFIG } from "@/config/business";

export default function TermsPage() {
  return (
    <div className="pb-16">
      <section className="bg-[#09575c] text-white py-12">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#2cc7a1]">
            Marketplace Guidelines
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight mt-2">
            TERMS AND CONDITIONS
          </h1>
        </div>
      </section>

      <article className="mx-auto max-w-4xl px-4 sm:px-6 pt-10">
        <div className="bg-white rounded-2xl border border-[#dfe3e3] p-6 sm:p-10 space-y-6 text-sm text-[#565c5d] leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-display text-2xl font-bold uppercase text-[#162223]">
              1. Order Request &amp; Manual Verification
            </h2>
            <p>
              Submitting a booking on {BUSINESS_CONFIG.brand.fullName} creates a ticket
              request with status <strong>PENDING PAYMENT VERIFICATION</strong>. No
              order is confirmed and no stadium entry pass is issued until the business
              owner manually verifies your Bitcoin (BTC) payment and delivers your PDF or QR
              ticket to your email address.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-2xl font-bold uppercase text-[#162223]">
              2. Fixture Discovery vs. Approved Ticket Listings
            </h2>
            <p>
              Match schedules, kick-off times (displayed in {BUSINESS_CONFIG.timezone}),
              team crests, and live scores are provided via API-Football solely for
              event discovery. Ticket orders are accepted exclusively for manually
              approved upcoming fixtures with assigned pricing tiers.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-2xl font-bold uppercase text-[#162223]">
              3. Customer Responsibility
            </h2>
            <p>
              Customers must provide an accurate full name, active WhatsApp/phone number,
              and valid email address for ticket delivery. Always include your exact
              order reference when sending payment or contacting our team.
            </p>
          </section>

          <div className="pt-4 border-t border-[#efefef] flex gap-4 text-xs font-semibold uppercase tracking-wider">
            <Link href="/refund-policy" className="text-[#09575c] hover:underline">
              Read Refund Policy
            </Link>
            <Link href="/matches" className="text-[#09575c] hover:underline">
              Browse Matches
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
}
