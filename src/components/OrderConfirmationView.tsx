"use client";

import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Mail,
  MessageCircle,
  Receipt,
  Ticket,
} from "lucide-react";
import type { LocalOrderRecord } from "@/types/football";
import {
  buildWhatsAppOrderUrl,
  formatKickoffTime,
  formatMatchDate,
  formatUsd,
} from "@/lib/format";

interface OrderConfirmationViewProps {
  order: LocalOrderRecord;
}

export function OrderConfirmationView({ order }: OrderConfirmationViewProps) {
  const whatsappUrl = buildWhatsAppOrderUrl({
    reference: order.reference,
    matchTitle: order.matchTitle,
    categoryName: order.categoryName,
    quantity: order.quantity,
    totalAmountUsd: order.totalAmountUsd,
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    customerPhone: order.customerPhone,
  });

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12">
      <div className="bg-white rounded-2xl border border-[#dfe3e3] overflow-hidden">
        {/* Top Banner */}
        <div className="bg-[#09575c] px-6 sm:px-8 py-8 text-white">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#2cc7a1]/20 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#2cc7a1] mb-4">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Request Submitted</span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight">
            YOUR ORDER HAS BEEN RECEIVED!
          </h1>
          <p className="text-sm sm:text-base text-white/85 mt-3 max-w-2xl leading-relaxed">
            Thank you for choosing us. Your payment and ticket request will be reviewed
            manually. Once verified, your ticket will be sent to the email address you
            provided.
          </p>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {/* Important Manual Verification Notice */}
          <div className="rounded-xl border border-[#09575c]/25 bg-[#09575c]/5 p-4 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-[#09575c] shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-[#162223] space-y-1">
              <p className="font-semibold">
                Important: This receipt is not a confirmed stadium ticket yet.
              </p>
              <p className="text-[#565c5d] leading-relaxed">
                No automatic payment verification has occurred. Our team will manually
                verify your Bitcoin (BTC) payment and email your actual ticket PDF or QR
                code to{" "}
                <strong className="text-[#162223]">{order.customerEmail}</strong>.
              </p>
            </div>
          </div>

          {/* Order Details Table */}
          <div className="rounded-xl border border-[#dfe3e3] divide-y divide-[#efefef]">
            <div className="p-4 flex items-center justify-between gap-4">
              <span className="text-xs uppercase tracking-[0.14em] font-semibold text-[#565c5d]">
                Order Reference
              </span>
              <span className="font-mono text-base font-bold text-[#09575c]">
                {order.reference}
              </span>
            </div>

            <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-xs uppercase tracking-[0.14em] font-semibold text-[#565c5d]">
                Match Details
              </span>
              <div className="sm:text-right">
                <p className="text-sm font-bold text-[#162223]">{order.matchTitle}</p>
                <p className="text-xs text-[#565c5d]">
                  {order.competitionName} • {formatMatchDate(order.kickoffIso)} at{" "}
                  {formatKickoffTime(order.kickoffIso)}
                </p>
                <p className="text-xs text-[#565c5d]">{order.venueDisplay}</p>
              </div>
            </div>

            <div className="p-4 flex items-center justify-between gap-4">
              <span className="text-xs uppercase tracking-[0.14em] font-semibold text-[#565c5d]">
                Ticket Quantity
              </span>
              <span className="text-sm font-semibold text-[#162223]">
                {order.quantity} × {order.categoryName} ({formatUsd(order.totalAmountUsd)})
              </span>
            </div>

            <div className="p-4 flex items-center justify-between gap-4">
              <span className="text-xs uppercase tracking-[0.14em] font-semibold text-[#565c5d]">
                Customer Email
              </span>
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#162223]">
                <Mail className="h-4 w-4 text-[#09575c]" />
                {order.customerEmail}
              </span>
            </div>

            <div className="p-4 flex items-center justify-between gap-4">
              <span className="text-xs uppercase tracking-[0.14em] font-semibold text-[#565c5d]">
                Payment Verification Status
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#09575c]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#09575c]">
                <Clock className="h-3.5 w-3.5" />
                {order.status}
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#09575c] px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#095c51] transition-colors"
            >
              <MessageCircle className="h-4 w-4 text-[#2cc7a1]" />
              <span>Send Payment Proof on WhatsApp</span>
            </a>

            <Link
              href="/orders"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#dfe3e3] bg-white px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#09575c] hover:border-[#09575c] transition-colors"
            >
              <Receipt className="h-4 w-4" />
              <span>View My Orders (Demo)</span>
            </Link>

            <Link
              href="/matches"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#dfe3e3] bg-[#f9fafa] px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#565c5d] hover:text-[#09575c] transition-colors"
            >
              <Ticket className="h-4 w-4" />
              <span>Browse Matches</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
