import Link from "next/link";
import { BUSINESS_CONFIG } from "@/config/business";

export default function RefundPolicyPage() {
  return (
    <div className="pb-16">
      <section className="bg-[#09575c] text-white py-12">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#2cc7a1]">
            Booking Protection
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight mt-2">
            REFUND POLICY
          </h1>
        </div>
      </section>

      <article className="mx-auto max-w-4xl px-4 sm:px-6 pt-10">
        <div className="bg-white rounded-2xl border border-[#dfe3e3] p-6 sm:p-10 space-y-6 text-sm text-[#565c5d] leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-display text-2xl font-bold uppercase text-[#162223]">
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
            <h2 className="font-display text-2xl font-bold uppercase text-[#162223]">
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
            <h2 className="font-display text-2xl font-bold uppercase text-[#162223]">
              3. Confirmed Ticket Cancellations
            </h2>
            <p>
              Once a verified PDF or QR stadium ticket has been manually dispatched to
              your email, orders cannot be cancelled or refunded unless the event itself
              is officially cancelled without rescheduling.
            </p>
          </section>

          <div className="pt-4 border-t border-[#efefef] flex gap-4 text-xs font-semibold uppercase tracking-wider">
            <Link href="/contact" className="text-[#09575c] hover:underline">
              Contact Support
            </Link>
            <Link href="/terms" className="text-[#09575c] hover:underline">
              Terms and Conditions
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
}
