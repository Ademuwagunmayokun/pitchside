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
      <section className="bg-[#F4F7FE] border-b border-[#E2E8F0] py-10 sm:py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#546EE5]">
              Local Browser Storage
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1E293B] mt-1">
              My Orders
            </h1>
          </div>

          {orders.length > 0 && (
            <button
              type="button"
              onClick={handleClearDemoOrders}
              className="inline-flex items-center gap-2 rounded border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#1E293B] hover:border-[#D92D20] hover:text-[#D92D20] transition-colors cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear Order History</span>
            </button>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 pt-10 space-y-6">
        <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 flex items-start gap-3">
          <Info className="h-5 w-5 text-[#546EE5] shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
            <strong className="text-[#1E293B]">Local Browser History:</strong>{" "}
            Orders shown here are stored strictly in this browser&apos;s{" "}
            <code>localStorage</code> and do not represent a server-side database.
            Ticket confirmation happens only after manual payment verification and email
            delivery by our team.
          </p>
        </div>

        {orders.length === 0 ? (
          <div className="bg-white rounded-lg border border-[#E2E8F0] p-10 text-center space-y-4">
            <Receipt className="h-10 w-10 text-[#546EE5] mx-auto" />
            <h2 className="text-xl font-bold text-[#1E293B]">
              No Local Orders Yet
            </h2>
            <p className="text-sm text-[#475569] max-w-md mx-auto">
              Select an upcoming match, pick a ticket tier, and complete the manual
              checkout flow to view your order record here.
            </p>
            <Link
              href="/matches"
              className="inline-flex items-center gap-2 rounded bg-[#546EE5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#445CD1] transition-colors"
            >
              <Ticket className="h-4 w-4" />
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
                  className="bg-white rounded-lg border border-[#E2E8F0] p-6 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#F1F5F9]">
                    <div>
                      <span className="font-mono text-xs font-bold text-[#546EE5]">
                        {order.reference}
                      </span>
                      <h2 className="text-lg font-bold text-[#1E293B] mt-0.5">
                        {order.matchTitle}
                      </h2>
                      <p className="text-xs text-[#64748B]">
                        {order.competitionName} • {formatMatchDate(order.kickoffIso)} at{" "}
                        {formatKickoffTime(order.kickoffIso)} • {order.venueDisplay}
                      </p>
                    </div>

                    <span className="inline-flex items-center gap-1.5 self-start sm:self-center rounded-full bg-[#F4F7FE] border border-[#546EE5]/25 px-3 py-1 text-xs font-semibold text-[#546EE5]">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{order.status}</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                    <div>
                      <span className="block text-[#64748B]">Tickets</span>
                      <span className="text-sm font-semibold text-[#1E293B]">
                        {order.quantity} × {order.categoryName}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[#64748B]">Delivery Email</span>
                      <span className="text-sm font-semibold text-[#1E293B]">
                        {order.customerEmail}
                      </span>
                    </div>
                    <div className="sm:text-right">
                      <span className="block text-[#64748B]">Total Amount</span>
                      <span className="text-2xl font-bold text-[#1E293B]">
                        {formatUsd(order.totalAmountUsd)}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-[#64748B]">
                      Not a confirmed ticket until manual payment verification is
                      complete.
                    </p>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded bg-[#546EE5] px-4 py-2 text-xs font-semibold text-white hover:bg-[#445CD1] transition-colors"
                    >
                      <MessageCircle className="h-4 w-4" />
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
