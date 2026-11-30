import Link from "next/link";
import { Mail, MessageCircle, ShieldCheck } from "lucide-react";
import { BUSINESS_CONFIG } from "@/config/business";
import { buildWhatsAppInquiryUrl } from "@/lib/format";

export function Footer() {
  const whatsappUrl = buildWhatsAppInquiryUrl(
    `Hello ${BUSINESS_CONFIG.brand.name} Team, I have a question about upcoming matchday tickets.`
  );

  return (
    <footer className="bg-[#09575c] text-white mt-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/15">
          {/* Brand & About Us */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-5 w-5 text-[#2cc7a1]"
                  aria-hidden="true"
                >
                  <rect
                    x="3"
                    y="4"
                    width="18"
                    height="16"
                    rx="2.5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  />
                  <line
                    x1="12"
                    y1="4"
                    x2="12"
                    y2="20"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                  <circle
                    cx="12"
                    cy="12"
                    r="3"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                </svg>
              </div>
              <span className="font-display text-2xl font-bold uppercase tracking-tight text-white">
                {BUSINESS_CONFIG.brand.name}
              </span>
            </Link>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#2cc7a1] mb-2">
                About Us
              </h3>
              <p className="text-sm text-white/80 leading-relaxed max-w-md">
                {BUSINESS_CONFIG.brand.aboutText}
              </p>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs text-white/90">
              <ShieldCheck className="h-3.5 w-3.5 text-[#2cc7a1]" />
              <span>Manual payment verification • Direct email e-ticket delivery</span>
            </div>
          </div>

          {/* Marketplace Links */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#2cc7a1] mb-4">
              Marketplace
            </h3>
            <ul className="space-y-2.5 text-sm text-white/85">
              <li>
                <Link href="/matches" className="hover:text-[#2cc7a1] transition-colors">
                  Browse Matches
                </Link>
              </li>
              <li>
                <Link
                  href="/competitions"
                  className="hover:text-[#2cc7a1] transition-colors"
                >
                  Competitions
                </Link>
              </li>
              <li>
                <Link
                  href="/#how-it-works"
                  className="hover:text-[#2cc7a1] transition-colors"
                >
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/orders" className="hover:text-[#2cc7a1] transition-colors">
                  My Orders (Local Demo)
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#2cc7a1] transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies & Direct Contact */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#2cc7a1] mb-4">
              Support &amp; Policies
            </h3>
            <ul className="space-y-2.5 text-sm text-white/85">
              <li>
                <Link href="/terms" className="hover:text-[#2cc7a1] transition-colors">
                  Terms and Conditions
                </Link>
              </li>
              <li>
                <Link
                  href="/refund-policy"
                  className="hover:text-[#2cc7a1] transition-colors"
                >
                  Refund Policy
                </Link>
              </li>
              <li className="pt-2">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-white hover:text-[#2cc7a1] transition-colors"
                >
                  <MessageCircle className="h-4 w-4 text-[#2cc7a1]" />
                  <span>WhatsApp: {BUSINESS_CONFIG.contact.whatsappDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${BUSINESS_CONFIG.contact.email}`}
                  className="inline-flex items-center gap-2 text-white hover:text-[#2cc7a1] transition-colors break-all"
                >
                  <Mail className="h-4 w-4 text-[#2cc7a1] shrink-0" />
                  <span>{BUSINESS_CONFIG.contact.email}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/70">
          <p>
            &copy; {BUSINESS_CONFIG.brand.copyrightYear} {BUSINESS_CONFIG.brand.fullName}.
            All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
