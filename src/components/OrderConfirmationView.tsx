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
      <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm overflow-hidden">
        {/* Top Banner */}
        <div className="bg-[#546EE5] px-6 sm:px-8 py-8 text-white">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold text-white mb-4">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Request Submitted</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            YOUR ORDER HAS BEEN RECEIVED!
          </h1>
          <p className="text-sm sm:text-base text-white/90 mt-3 max-w-2xl leading-relaxed">
            Thank you for choosing us. Your payment and ticket request will be reviewed
            manually. Once verified, your ticket will be sent to the email address you
            provided.
          </p>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {/* Important Manual Verification Notice */}
          <div className="rounded-lg border border-[#E2E8F0] bg-[#F4F7FE] p-4 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-[#546EE5] shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-[#1E293B] space-y-1">
              <p className="font-semibold">
                Important: This receipt is not a confirmed stadium ticket yet.
              </p>
              <p className="text-[#475569] leading-relaxed">
                No automatic payment verification has occurred. Our team will manually
                verify your Bitcoin (BTC) payment and email your actual ticket PDF or QR
                code to <strong className="text-[#1E293B]">{order.customerEmail}</strong>.
              </p>
            </div>
          </div>

          {/* Order Details Table */}
          <div className="rounded-lg border border-[#E2E8F0] divide-y divide-[#F1F5F9]">
            <div className="p-4 flex items-center justify-between gap-4">
              <span className="text-xs font-semibold text-[#64748B]">
                Order Reference
              </span>
              <span className="font-mono text-base font-bold text-[#546EE5]">
                {order.reference}
              </span>
            </div>

            <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#64748B]">
                Match Details
              </span>
              <div className="sm:text-right">
                <p className="text-sm font-bold text-[#1E293B]">{order.matchTitle}</p>
                <p className="text-xs text-[#64748B]">
                  {order.competitionName} • {formatMatchDate(order.kickoffIso)} at{" "}
                  {formatKickoffTime(order.kickoffIso)}
                </p>
                <p className="text-xs text-[#64748B]">{order.venueDisplay}</p>
              </div>
            </div>

            <div className="p-4 flex items-center justify-between gap-4">
              <span className="text-xs font-semibold text-[#64748B]">
                Ticket Quantity
              </span>
              <span className="text-sm font-semibold text-[#1E293B]">
                {order.quantity} × {order.categoryName} ({formatUsd(order.totalAmountUsd)})
              </span>
            </div>

            <div className="p-4 flex items-center justify-between gap-4">
              <span className="text-xs font-semibold text-[#64748B]">
                Customer Email
              </span>
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1E293B]">
                <Mail className="h-4 w-4 text-[#546EE5]" />
                {order.customerEmail}
              </span>
            </div>

            <div className="p-4 flex items-center justify-between gap-4">
              <span className="text-xs font-semibold text-[#64748B]">
                Payment Verification Status
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F7FE] border border-[#546EE5]/30 px-3 py-1 text-xs font-semibold text-[#546EE5]">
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
              className="flex-1 inline-flex items-center justify-center gap-2 rounded bg-[#546EE5] px-5 py-3 text-sm font-semibold text-white hover:bg-[#445CD1] transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Send Payment Proof on WhatsApp</span>
            </a>

            <Link
              href="/orders"
              className="inline-flex items-center justify-center gap-2 rounded border border-[#E2E8F0] bg-white px-5 py-3 text-sm font-semibold text-[#1E293B] hover:border-[#546EE5] transition-colors"
            >
              <Receipt className="h-4 w-4" />
              <span>My Orders</span>
            </Link>

            <Link
              href="/matches"
              className="inline-flex items-center justify-center gap-2 rounded border border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3 text-sm font-semibold text-[#475569] hover:text-[#1E293B] transition-colors"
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
