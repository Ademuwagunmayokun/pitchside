import { BUSINESS_CONFIG } from "@/config/business";
import type { LocalOrderRecord } from "@/types/football";

const LAGOS_TZ = BUSINESS_CONFIG.timezone;

export function formatNgn(amount: number): string {
  return `₦${amount.toLocaleString("en-NG", {
    maximumFractionDigits: 0,
  })}`;
}

export function formatMatchDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Date TBD";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: LAGOS_TZ,
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatMatchDateLong(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Date TBD";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: LAGOS_TZ,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatKickoffTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Time TBD";
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone: LAGOS_TZ,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
  return `${time} WAT`;
}

export function formatLagosDateKey(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: LAGOS_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const year = parts.find((p) => p.type === "year")?.value ?? "";
  const month = parts.find((p) => p.type === "month")?.value ?? "";
  const day = parts.find((p) => p.type === "day")?.value ?? "";
  return `${year}-${month}-${day}`;
}

export function getTodayLagosDateKey(): string {
  return formatLagosDateKey(new Date().toISOString());
}

export function formatTimestampLagos(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return (
    new Intl.DateTimeFormat("en-GB", {
      timeZone: LAGOS_TZ,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(date) + " WAT"
  );
}

export function buildWhatsAppOrderUrl(order: {
  reference: string;
  matchTitle: string;
  categoryName: string;
  quantity: number;
  totalAmountNgn: number;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
}): string {
  const lines = [
    `Hello ${BUSINESS_CONFIG.brand.name} Team,`,
    ``,
    `I have initiated a ticket order and would like to confirm payment:`,
    `• Order Reference: ${order.reference}`,
    `• Match: ${order.matchTitle}`,
    `• Category: ${order.categoryName}`,
    `• Quantity: ${order.quantity}`,
    `• Total Amount: ${formatNgn(order.totalAmountNgn)}`,
    `• Name: ${order.customerName}`,
    `• Email for Ticket Delivery: ${order.customerEmail}`,
    ...(order.customerPhone ? [`• Phone: ${order.customerPhone}`] : []),
    ``,
    `Please verify my transfer and send the match ticket to my email.`,
  ];

  const text = encodeURIComponent(lines.join("\n"));
  return `https://wa.me/${BUSINESS_CONFIG.contact.whatsappNumber}?text=${text}`;
}

export function buildWhatsAppInquiryUrl(message: string): string {
  return `https://wa.me/${BUSINESS_CONFIG.contact.whatsappNumber}?text=${encodeURIComponent(
    message
  )}`;
}

export function formatOrderBankCopyText(order: Pick<
  LocalOrderRecord,
  "reference" | "matchTitle" | "quantity" | "totalAmountNgn" | "categoryName"
>): string {
  return [
    `${BUSINESS_CONFIG.brand.name} — MANUAL PAYMENT DETAILS`,
    `Bank Name: ${BUSINESS_CONFIG.payment.bankName}`,
    `Account Name: ${BUSINESS_CONFIG.payment.accountName}`,
    `Account Number: ${BUSINESS_CONFIG.payment.accountNumber}`,
    `Amount: ${formatNgn(order.totalAmountNgn)}`,
    `Order Reference: ${order.reference}`,
    `Match: ${order.matchTitle} (${order.quantity}x ${order.categoryName})`,
  ].join("\n");
}
