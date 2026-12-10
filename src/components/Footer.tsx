import Link from "next/link";
import { Mail, MessageCircle } from "lucide-react";
import { BUSINESS_CONFIG } from "@/config/business";
import { buildWhatsAppInquiryUrl } from "@/lib/format";

export function Footer() {
  const whatsappUrl = buildWhatsAppInquiryUrl(
    `Hello ${BUSINESS_CONFIG.brand.name} Team, I have a question about upcoming matchday tickets.`
  );

  return (
    <footer className="bg-[#0F172A] text-white mt-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-10 border-b border-white/10">
          {/* Brand & About Us */}
          <div className="lg:col-span-2 space-y-3">
            <Link
              href="/"
              className="inline-block text-2xl font-bold tracking-tight text-white"
            >
              {BUSINESS_CONFIG.brand.name.charAt(0) +
                BUSINESS_CONFIG.brand.name.slice(1).toLowerCase()}
            </Link>
            <p className="text-sm text-[#94A3B8] leading-relaxed max-w-md">
              {BUSINESS_CONFIG.brand.aboutText}
            </p>
          </div>

          {/* Marketplace Links */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white/70 mb-3.5">
              Marketplace
            </h3>
            <ul className="space-y-2 text-sm text-[#CBD5E1]">
              <li>
                <Link href="/matches" className="hover:text-white transition-colors">
                  Browse Matches
                </Link>
              </li>
              <li>
                <Link
                  href="/competitions"
                  className="hover:text-white transition-colors"
                >
                  Competitions
                </Link>
              </li>
              <li>
                <Link
                  href="/#how-it-works"
                  className="hover:text-white transition-colors"
                >
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/orders" className="hover:text-white transition-colors">
                  My Orders
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies & Direct Contact */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white/70 mb-3.5">
              Support &amp; Policies
            </h3>
            <ul className="space-y-2 text-sm text-[#CBD5E1]">
              <li>
                <Link href="/terms" className="hover:text-white transition-colors">
                  Terms and Conditions
                </Link>
              </li>
              <li>
                <Link
                  href="/refund-policy"
                  className="hover:text-white transition-colors"
                >
                  Refund Policy
                </Link>
              </li>
              <li className="pt-2">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-white hover:text-[#546EE5] transition-colors"
                >
                  <MessageCircle className="h-4 w-4 text-[#546EE5]" />
                  <span>{BUSINESS_CONFIG.contact.whatsappDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${BUSINESS_CONFIG.contact.email}`}
                  className="inline-flex items-center gap-2 text-white hover:text-[#546EE5] transition-colors break-all"
                >
                  <Mail className="h-4 w-4 text-[#546EE5] shrink-0" />
                  <span>{BUSINESS_CONFIG.contact.email}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 text-xs text-[#94A3B8]">
          &copy; {BUSINESS_CONFIG.brand.copyrightYear}{" "}
          {BUSINESS_CONFIG.brand.fullName}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
