import { Clock, Mail, MessageCircle } from "lucide-react";
import { BUSINESS_CONFIG } from "@/config/business";
import { buildWhatsAppInquiryUrl } from "@/lib/format";

export default function ContactPage() {
  const whatsappUrl = buildWhatsAppInquiryUrl(
    `Hello ${BUSINESS_CONFIG.brand.name} Team, I need assistance with a football matchday ticket order.`
  );

  return (
    <div className="pb-16">
      <section className="bg-[#F4F7FE] border-b border-[#E2E8F0] py-10 sm:py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#546EE5]">
            Concierge &amp; Verification Desk
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1E293B] mt-1.5">
            Contact Us
          </h1>
          <p className="text-sm sm:text-base text-[#475569] mt-2 max-w-2xl">
            Reach our matchday team directly on WhatsApp or email for payment
            verification, seat allocation inquiries, or ticket delivery updates.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 sm:px-6 pt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border border-[#E2E8F0] p-6 sm:p-7 space-y-5">
          <div className="h-11 w-11 rounded-lg bg-[#F4F7FE] flex items-center justify-center">
            <MessageCircle className="h-5 w-5 text-[#546EE5]" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-[#1E293B]">
              WhatsApp Concierge
            </h2>
            <p className="text-sm text-[#475569] mt-1.5 leading-relaxed">
              Fastest way to submit Bitcoin transaction confirmations, quote your order
              reference, and request ticket availability updates.
            </p>
          </div>
          <p className="text-sm font-semibold text-[#1E293B]">
            {BUSINESS_CONFIG.contact.whatsappDisplay}
          </p>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded bg-[#546EE5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#445CD1] transition-colors"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Start WhatsApp Chat</span>
          </a>
        </div>

        <div className="bg-white rounded-lg border border-[#E2E8F0] p-6 sm:p-7 space-y-5">
          <div className="h-11 w-11 rounded-lg bg-[#F4F7FE] flex items-center justify-center">
            <Mail className="h-5 w-5 text-[#546EE5]" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-[#1E293B]">
              Email &amp; Office Hours
            </h2>
            <p className="text-sm text-[#475569] mt-1.5 leading-relaxed">
              All confirmed PDF and QR match tickets are manually delivered from our
              verification desk to the email provided at checkout.
            </p>
          </div>

          <div className="space-y-2.5 text-sm text-[#475569]">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-[#546EE5]" />
              <a
                href={`mailto:${BUSINESS_CONFIG.contact.email}`}
                className="font-semibold text-[#546EE5] hover:underline"
              >
                {BUSINESS_CONFIG.contact.email}
              </a>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#546EE5]" />
              <span>{BUSINESS_CONFIG.contact.supportHours}</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
