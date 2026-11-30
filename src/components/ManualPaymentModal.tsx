"use client";

import { useState } from "react";
import {
  Bitcoin,
  Check,
  Clock,
  Copy,
  MessageCircle,
  ShieldAlert,
  X,
} from "lucide-react";
import { BUSINESS_CONFIG } from "@/config/business";
import type { LocalOrderRecord } from "@/types/football";
import {
  buildWhatsAppOrderUrl,
  formatOrderPaymentCopyText,
  formatUsd,
} from "@/lib/format";

interface ManualPaymentModalProps {
  order: LocalOrderRecord;
  isOpen: boolean;
  onClose: () => void;
  onConfirmPaymentSubmitted: () => void;
}

export function ManualPaymentModal({
  order,
  isOpen,
  onClose,
  onConfirmPaymentSubmitted,
}: ManualPaymentModalProps) {
  const [copiedDetails, setCopiedDetails] = useState(false);
  const [copiedWallet, setCopiedWallet] = useState(false);

  if (!isOpen) return null;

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

  const handleCopyWalletOnly = async () => {
    try {
      await navigator.clipboard.writeText(BUSINESS_CONFIG.payment.walletAddress);
      setCopiedWallet(true);
      window.setTimeout(() => setCopiedWallet(false), 2400);
    } catch {
      setCopiedWallet(false);
    }
  };

  const handleCopyPaymentDetails = async () => {
    const text = formatOrderPaymentCopyText(order);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedDetails(true);
      window.setTimeout(() => setCopiedDetails(false), 2400);
    } catch {
      setCopiedDetails(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="manual-payment-heading"
    >
      <div className="relative w-full max-w-xl rounded-2xl border border-[#dfe3e3] bg-white shadow-2xl overflow-hidden my-auto">
        {/* Top Modal Header */}
        <div className="bg-[#09575c] px-6 py-5 text-white flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2cc7a1]/20 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#2cc7a1] mb-2">
              <Clock className="h-3 w-3" />
              <span>{order.status}</span>
            </span>
            <h2
              id="manual-payment-heading"
              className="font-display text-3xl font-bold uppercase tracking-tight"
            >
              Complete Your Payment
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close payment modal"
            className="rounded-lg p-1.5 text-white/80 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Order Summary Strip */}
          <div className="rounded-xl border border-[#dfe3e3] bg-[#f8fafa] p-4 grid grid-cols-2 gap-3 text-sm">
            <div>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#565c5d]">
                Order Reference
              </span>
              <span className="font-mono text-sm font-bold text-[#09575c]">
                {order.reference}
              </span>
            </div>
            <div className="text-right">
              <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#565c5d]">
                Total Amount
              </span>
              <span className="font-display text-2xl font-bold text-[#09575c] leading-none">
                {formatUsd(order.totalAmountUsd)}
              </span>
            </div>
            <div className="col-span-2 pt-2 border-t border-[#e5e8e8] flex flex-wrap items-center justify-between gap-2 text-xs text-[#565c5d]">
              <span className="font-semibold text-[#162223]">
                {order.matchTitle}
              </span>
              <span>
                {order.quantity} × {order.categoryName}
              </span>
            </div>
          </div>

          {/* Owner Bitcoin Wallet Details */}
          <div className="rounded-xl border border-[#09575c]/25 bg-white p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#09575c]">
                <Bitcoin className="h-4 w-4 text-[#2cc7a1]" />
                <span>Bitcoin (BTC) Payment Wallet</span>
              </div>
              <span className="text-[10px] font-medium text-[#565c5d]">
                Manual verification
              </span>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 py-2 border-b border-[#efefef]">
                <span className="text-[#565c5d]">Payment Method</span>
                <span className="font-semibold text-[#162223]">
                  {BUSINESS_CONFIG.payment.methodLabel}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 py-2 border-b border-[#efefef]">
                <span className="text-[#565c5d]">Network</span>
                <span className="font-semibold text-[#162223]">
                  {BUSINESS_CONFIG.payment.network}
                </span>
              </div>

              <div className="pt-1 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#565c5d]">
                    Wallet Address
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopyWalletOnly()}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#09575c] hover:text-[#095c51] cursor-pointer"
                  >
                    {copiedWallet ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#095c51]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy Address</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="rounded-lg border border-[#dfe3e3] bg-[#f8fafa] px-3.5 py-2.5 font-mono text-xs sm:text-sm font-bold text-[#09575c] break-all select-all">
                  {BUSINESS_CONFIG.payment.walletAddress}
                </div>
              </div>
            </div>
          </div>

          {/* Instructions */}
          <div className="rounded-xl bg-[#efefef]/70 border border-[#dfe3e3] p-4 flex items-start gap-3">
            <ShieldAlert className="h-5 w-5 text-[#09575c] shrink-0 mt-0.5" />
            <p className="text-xs text-[#565c5d] leading-relaxed">
              {BUSINESS_CONFIG.payment.paymentNotice}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={() => void handleCopyPaymentDetails()}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#dfe3e3] bg-white px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#09575c] hover:border-[#09575c] transition-colors cursor-pointer"
            >
              {copiedDetails ? (
                <>
                  <Check className="h-4 w-4 text-[#095c51]" />
                  <span>Payment Details Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>Copy Payment Details</span>
                </>
              )}
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#2cc7a1] bg-[#2cc7a1]/15 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#09575c] hover:bg-[#2cc7a1]/25 transition-colors"
            >
              <MessageCircle className="h-4 w-4 text-[#095c51]" />
              <span>Contact on WhatsApp</span>
            </a>
          </div>

          <button
            type="button"
            onClick={onConfirmPaymentSubmitted}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#09575c] px-6 py-3.5 text-sm font-semibold uppercase tracking-wider text-white hover:bg-[#095c51] transition-colors cursor-pointer"
          >
            <span>I&apos;ve Made Payment</span>
          </button>

          <p className="text-[11px] text-center text-[#565c5d]">
            Status remains <strong>PENDING PAYMENT VERIFICATION</strong> until our team
            verifies your Bitcoin payment and sends your PDF/QR ticket to{" "}
            <span className="font-medium text-[#162223]">{order.customerEmail}</span>.
          </p>
        </div>
      </div>
    </div>
  );
}
