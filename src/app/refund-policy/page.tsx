import Link from "next/link";
import { BUSINESS_CONFIG } from "@/config/business";

export default function RefundPolicyPage() {
  return (
    <div className="pb-16">
      <section className="bg-[#F4F7FE] border-b border-[#E2E8F0] py-10">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#546EE5]">
            Booking Protection
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1E293B] mt-1.5">
            Refund Policy
          </h1>
        </div>
      </section>

      <article className="mx-auto max-w-4xl px-4 sm:px-6 pt-10">
        <div className="bg-white rounded-lg border border-[#E2E8F0] p-6 sm:p-10 space-y-6 text-sm text-[#475569] leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1E293B]">
              1. Unfulfilled or Unavailable Allocations
            </h2>
            <p>
              If a payment is verified by {BUSINESS_CONFIG.brand.fullName} and the
              requested seat category becomes unavailable before ticket dispatch, the
              customer is entitled to either an equivalent upgrade/alternative option or
              a full refund of the paid amount.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1E293B]">
              2. Postponed or Rescheduled Fixtures
            </h2>
            <p>
              When a football governing body reschedules an upcoming match, confirmed
              tickets normally remain valid for the new kickoff date. If you are unable
              to attend the rescheduled date, contact our WhatsApp desk with your order
              reference to review available options.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1E293B]">
              3. Confirmed Ticket Cancellations
            </h2>
            <p>
              Once a verified PDF or QR stadium ticket has been manually dispatched to
              your email, orders cannot be cancelled or refunded unless the event itself
              is officially cancelled without rescheduling.
            </p>
          </section>

          <div className="pt-4 border-t border-[#F1F5F9] flex gap-5 text-xs font-semibold">
            <Link href="/contact" className="text-[#546EE5] hover:underline">
              Contact Support
            </Link>
            <Link href="/terms" className="text-[#546EE5] hover:underline">
              Terms and Conditions
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
}
