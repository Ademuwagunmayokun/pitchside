"use client";

import { useCallback, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  Clock,
  Info,
  MessageCircle,
  Receipt,
  Ticket,
  Trash2,
} from "lucide-react";
import type { LocalOrderRecord } from "@/types/football";
import { clearLocalOrders, getLocalOrders } from "@/lib/orders";
import {
  buildWhatsAppOrderUrl,
  formatKickoffTime,
  formatMatchDate,
  formatUsd,
} from "@/lib/format";

const EMPTY_ORDERS: LocalOrderRecord[] = [];
let cachedOrdersJson = "";
let cachedOrdersSnapshot: LocalOrderRecord[] = EMPTY_ORDERS;

function subscribeToOrders(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener("pitchside-orders-updated", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("pitchside-orders-updated", callback);
  };
}

function getOrdersSnapshot(): LocalOrderRecord[] {
  const list = getLocalOrders();
  const serialized = JSON.stringify(list);
  if (serialized !== cachedOrdersJson) {
    cachedOrdersJson = serialized;
    cachedOrdersSnapshot = list;
  }
  return cachedOrdersSnapshot;
}

function getOrdersServerSnapshot(): LocalOrderRecord[] {
  return EMPTY_ORDERS;
}

export default function OrdersPage() {
  const orders = useSyncExternalStore(
    subscribeToOrders,
    getOrdersSnapshot,
    getOrdersServerSnapshot
  );

  const handleClearDemoOrders = useCallback(() => {
    clearLocalOrders();
    cachedOrdersJson = "";
    cachedOrdersSnapshot = EMPTY_ORDERS;
    window.dispatchEvent(new Event("pitchside-orders-updated"));
  }, []);

  return (
    <div className="pb-16">
      <section className="bg-[#09575c] text-white py-12 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#2cc7a1]">
              Local Demonstration Only
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight mt-1">
              MY ORDERS
            </h1>
          </div>

          {orders.length > 0 && (
            <button
              type="button"
              onClick={handleClearDemoOrders}
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-white/20 transition-colors cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear Demo History</span>
            </button>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 pt-10 space-y-6">
        {/* LocalStorage Disclaimer */}
        <div className="rounded-xl border border-[#09575c]/25 bg-white p-4 flex items-start gap-3">
          <Info className="h-5 w-5 text-[#09575c] shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm text-[#565c5d] leading-relaxed">
            <strong className="text-[#162223]">Local Browser Demonstration:</strong>{" "}
            Orders shown here are stored strictly in this browser&apos;s{" "}
            <code>localStorage</code> for demonstration purposes and do not represent a
            server-side database. Real ticket confirmation happens only after manual
            payment verification and email delivery by our team.
          </p>
        </div>

        {orders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#dfe3e3] p-10 text-center space-y-4">
            <Receipt className="h-10 w-10 text-[#09575c] mx-auto" />
            <h2 className="font-display text-3xl font-bold uppercase text-[#162223]">
              No Local Orders Yet
            </h2>
            <p className="text-sm text-[#565c5d] max-w-md mx-auto">
              Select an approved match, pick a ticket tier, and complete the manual
              checkout flow to preview your order record here.
            </p>
            <Link
              href="/matches"
              className="inline-flex items-center gap-2 rounded-xl bg-[#09575c] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#095c51] transition-colors"
            >
              <Ticket className="h-4 w-4 text-[#2cc7a1]" />
              <span>Browse Matches</span>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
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
                <article
                  key={order.reference}
                  className="bg-white rounded-2xl border border-[#dfe3e3] p-6 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#efefef]">
                    <div>
                      <span className="font-mono text-xs font-bold text-[#09575c]">
                        {order.reference}
                      </span>
                      <h2 className="font-display text-2xl font-bold uppercase text-[#162223] mt-0.5">
                        {order.matchTitle}
                      </h2>
                      <p className="text-xs text-[#565c5d]">
                        {order.competitionName} • {formatMatchDate(order.kickoffIso)} at{" "}
                        {formatKickoffTime(order.kickoffIso)} • {order.venueDisplay}
                      </p>
                    </div>

                    <span className="inline-flex items-center gap-1.5 self-start sm:self-center rounded-full bg-[#09575c]/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#09575c]">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{order.status}</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                    <div>
                      <span className="block uppercase tracking-wider text-[#565c5d]">
                        Tickets
                      </span>
                      <span className="text-sm font-semibold text-[#162223]">
                        {order.quantity} × {order.categoryName}
                      </span>
                    </div>
                    <div>
                      <span className="block uppercase tracking-wider text-[#565c5d]">
                        Delivery Email
                      </span>
                      <span className="text-sm font-semibold text-[#162223]">
                        {order.customerEmail}
                      </span>
                    </div>
                    <div className="sm:text-right">
                      <span className="block uppercase tracking-wider text-[#565c5d]">
                        Total Amount
                      </span>
                      <span className="font-display text-2xl font-bold text-[#09575c]">
                        {formatUsd(order.totalAmountUsd)}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-[11px] text-[#565c5d]">
                      Not a confirmed ticket until manual payment verification is complete.
                    </p>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#09575c] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#095c51] transition-colors"
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-[#2cc7a1]" />
                      <span>Follow Up on WhatsApp</span>
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
