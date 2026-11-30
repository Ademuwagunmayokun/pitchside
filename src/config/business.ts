import type {
  CompetitionFilterKey,
  TicketCategoryId,
  TicketTier,
} from "@/types/football";

/**
 * CENTRALIZED FRONTEND BUSINESS CONFIGURATION
 * ---------------------------------------------------------------------------
 * Update brand details, WhatsApp number, contact email, Bitcoin wallet details,
 * ticket pricing tiers, and optional per-match price overrides in this file.
 *
 * IMPORTANT:
 * - No backend, database, or payment gateway is connected.
 * - Live & upcoming football matches are fetched dynamically from online APIs
 *   (ESPN Public Soccer API by default, or API-Football when configured).
 */

export interface ApprovedTicketListingRule {
  /** Match external ID (ESPN event ID or API-Football fixture ID) */
  externalId: string;
  imageUrl?: string;
  description?: string;
  tiers: TicketTier[];
}

export const DEFAULT_TICKET_TIERS: TicketTier[] = [
  {
    id: "standard",
    name: "Standard",
    description:
      "Upper or lower tier general admission seating with clear pitch sightlines.",
    perks: [
      "Allocated stadium seat",
      "Digital PDF / QR e-ticket delivery",
      "Seats seated together for pairs",
    ],
    priceUsd: 85,
    availabilityLabel: "Available",
  },
  {
    id: "premium",
    name: "Premium",
    description:
      "Central longside lower/mid-tier vantage point close to the touchline.",
    perks: [
      "Longside central view",
      "Dedicated stadium gate entry",
      "Priority WhatsApp concierge support",
    ],
    priceUsd: 160,
    availabilityLabel: "Limited Availability",
  },
  {
    id: "vip",
    name: "VIP Hospitality",
    description:
      "Executive lounge access with padded seating and pre-match hospitality.",
    perks: [
      "Executive padded matchday seats",
      "Complimentary lounge refreshments",
      "Fast-track VIP entrance & concierge",
    ],
    priceUsd: 290,
    availabilityLabel: "VIP Allocation",
  },
];

export const BUSINESS_CONFIG = {
  brand: {
    name: "PITCHSIDE",
    fullName: "Pitchside Matchday Exchange",
    announcementBar: "Your next matchday experience starts here.",
    trustBadge: "Your matchday starts with us.",
    tagline:
      "Curated European & international football matchday tickets with direct human verification.",
    aboutText:
      "Pitchside connects travelling supporters and matchday enthusiasts with verified stadium allocations across Europe's premier competitions. Every order is manually verified and dispatched directly to your inbox.",
    copyrightYear: 2026,
  },
  timezone: "Africa/Lagos",
  currency: {
    code: "USD",
    symbol: "$",
    locale: "en-US",
  },
  contact: {
    /** Digits only in international format (no '+' or spaces) for wa.me links */
    whatsappNumber: "2348000000000",
    whatsappDisplay: "+234 800 000 0000",
    email: "concierge@pitchside-tickets.example",
    supportHours: "Daily, 08:00 – 22:00 WAT",
    location: "Victoria Island, Lagos, Nigeria",
  },
  payment: {
    methodLabel: "Bitcoin (BTC)",
    network: "Bitcoin Mainnet (BTC)",
    walletAddress: "bc1q7r8rpv2jv6696c04fh0juyrqskd5adu82fvfdl",
    paymentNotice:
      "Send the exact USD equivalent in Bitcoin (BTC) to the wallet address above. After making payment, contact our team with your payment confirmation / transaction ID and order reference. Your ticket will be verified and delivered to your email manually.",
  },
  /**
   * When false (default), all upcoming fixtures returned by the live online
   * football API can be booked using `defaultTicketTiers` (or per-match overrides
   * in `approvedFixtureOverrides`). Set to true to restrict ticket sales only to
   * explicitly listed fixture IDs. Live and completed matches are never bookable.
   */
  requireManualWhitelist: false,
  defaultTicketTiers: DEFAULT_TICKET_TIERS,
  approvedFixtureOverrides: [] as ApprovedTicketListingRule[],
} as const;

export const TRENDING_COMPETITIONS: Array<{
  label: string;
  filterKey: Exclude<CompetitionFilterKey, "all" | "other">;
  espnSlug: string;
}> = [
  { label: "Premier League", filterKey: "premier-league", espnSlug: "eng.1" },
  {
    label: "Champions League",
    filterKey: "champions-league",
    espnSlug: "uefa.champions",
  },
  { label: "La Liga", filterKey: "la-liga", espnSlug: "esp.1" },
  { label: "Serie A", filterKey: "serie-a", espnSlug: "ita.1" },
  { label: "Bundesliga", filterKey: "bundesliga", espnSlug: "ger.1" },
];

export const COMPETITION_FILTER_OPTIONS: Array<{
  label: string;
  value: CompetitionFilterKey;
}> = [
  { label: "All Matches", value: "all" },
  { label: "Premier League", value: "premier-league" },
  { label: "Champions League", value: "champions-league" },
  { label: "La Liga", value: "la-liga" },
  { label: "Serie A", value: "serie-a" },
  { label: "Bundesliga", value: "bundesliga" },
  { label: "Other Competitions", value: "other" },
];

export function createCustomTiers(
  prices: Record<TicketCategoryId, number>
): TicketTier[] {
  return DEFAULT_TICKET_TIERS.map((tier) => ({
    ...tier,
    priceUsd: prices[tier.id],
  }));
}
