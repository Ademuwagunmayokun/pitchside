import Link from "next/link";
import { BUSINESS_CONFIG } from "@/config/business";

export default function TermsPage() {
  return (
    <div className="pb-16">
      <section className="bg-[#F4F7FE] border-b border-[#E2E8F0] py-10">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#546EE5]">
            Marketplace Guidelines
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1E293B] mt-1.5">
            Terms and Conditions
          </h1>
        </div>
      </section>

      <article className="mx-auto max-w-4xl px-4 sm:px-6 pt-10">
        <div className="bg-white rounded-lg border border-[#E2E8F0] p-6 sm:p-10 space-y-6 text-sm text-[#475569] leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1E293B]">
              1. Order Request &amp; Manual Verification
            </h2>
            <p>
              Submitting a booking on {BUSINESS_CONFIG.brand.fullName} creates a ticket
              request with status{" "}
              <strong className="text-[#1E293B]">PENDING PAYMENT VERIFICATION</strong>.
              No order is confirmed and no stadium entry pass is issued until the
              business owner manually verifies your Bitcoin (BTC) payment and delivers
              your PDF or QR ticket to your email address.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1E293B]">
              2. Fixture Discovery vs. Ticket Allocations
            </h2>
            <p>
              Match schedules, kick-off times (displayed in {BUSINESS_CONFIG.timezone}),
              team crests, and live scores are retrieved from live football data feeds.
              Ticket orders are accepted exclusively for upcoming fixtures prior to
              kickoff.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1E293B]">
              3. Customer Responsibility
            </h2>
            <p>
              Customers must provide an accurate full name, active WhatsApp/phone
              number, and valid email address for ticket delivery. Always include your
              exact order reference when sending payment or contacting our team.
            </p>
          </section>

          <div className="pt-4 border-t border-[#F1F5F9] flex gap-5 text-xs font-semibold">
            <Link href="/refund-policy" className="text-[#546EE5] hover:underline">
              Read Refund Policy
            </Link>
            <Link href="/matches" className="text-[#546EE5] hover:underline">
              Browse Matches
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
}
