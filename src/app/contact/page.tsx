import { Clock, Mail, MapPin, MessageCircle, ShieldCheck } from "lucide-react";
import { BUSINESS_CONFIG } from "@/config/business";
import { buildWhatsAppInquiryUrl } from "@/lib/format";

export default function ContactPage() {
  const whatsappUrl = buildWhatsAppInquiryUrl(
    `Hello ${BUSINESS_CONFIG.brand.name} Team, I need assistance with a football matchday ticket order.`
  );

  return (
    <div className="pb-16">
      <section className="bg-[#09575c] text-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#2cc7a1]">
            Concierge &amp; Verification Desk
          </span>
          <h1 className="font-display text-4xl sm:text-6xl font-bold uppercase tracking-tight mt-2">
            CONTACT US
          </h1>
          <p className="text-sm sm:text-base text-white/85 mt-2 max-w-2xl">
            Reach our matchday team directly on WhatsApp or email for payment
            verification, seat allocation inquiries, or ticket delivery updates.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 pt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-[#dfe3e3] p-7 space-y-5">
          <div className="h-11 w-11 rounded-xl bg-[#2cc7a1]/20 flex items-center justify-center">
            <MessageCircle className="h-5 w-5 text-[#09575c]" />
          </div>
          <div>
            <h2 className="font-display text-3xl font-bold uppercase text-[#162223]">
              WhatsApp Concierge
            </h2>
            <p className="text-sm text-[#565c5d] mt-1.5 leading-relaxed">
              Fastest way to submit Bitcoin transaction confirmations, quote your order reference,
              and request ticket availability for API-discovered fixtures.
            </p>
          </div>
          <p className="text-sm font-semibold text-[#09575c]">
            {BUSINESS_CONFIG.contact.whatsappDisplay}
          </p>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-[#09575c] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#095c51] transition-colors"
          >
            <MessageCircle className="h-4 w-4 text-[#2cc7a1]" />
            <span>Start WhatsApp Chat</span>
          </a>
        </div>

        <div className="bg-white rounded-2xl border border-[#dfe3e3] p-7 space-y-5">
          <div className="h-11 w-11 rounded-xl bg-[#09575c]/10 flex items-center justify-center">
            <Mail className="h-5 w-5 text-[#09575c]" />
          </div>
          <div>
            <h2 className="font-display text-3xl font-bold uppercase text-[#162223]">
              Email &amp; Office Hours
            </h2>
            <p className="text-sm text-[#565c5d] mt-1.5 leading-relaxed">
              All confirmed PDF and QR match tickets are manually delivered from our
              verification desk to the email provided at checkout.
            </p>
          </div>

          <div className="space-y-2.5 text-sm text-[#565c5d]">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-[#09575c]" />
              <a
                href={`mailto:${BUSINESS_CONFIG.contact.email}`}
                className="font-semibold text-[#09575c] hover:underline"
              >
                {BUSINESS_CONFIG.contact.email}
              </a>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#09575c]" />
              <span>{BUSINESS_CONFIG.contact.supportHours}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#09575c]" />
              <span>{BUSINESS_CONFIG.contact.location}</span>
            </div>
            <div className="flex items-center gap-2 pt-2 text-xs">
              <ShieldCheck className="h-4 w-4 text-[#095c51]" />
              <span>Timezone: {BUSINESS_CONFIG.timezone}</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
