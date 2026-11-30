import type {
  CompetitionFilterKey,
  NormalizedFixture,
  TicketCategoryId,
  TicketTier,
} from "@/types/football";

/**
 * CENTRALIZED FRONTEND BUSINESS CONFIGURATION
 * ---------------------------------------------------------------------------
 * Update brand details, WhatsApp number, contact email, bank transfer details,
 * ticket pricing tiers, and manually approved match listings in this file.
 *
 * IMPORTANT:
 * - No backend, database, or payment gateway is connected.
 * - API-Football fixtures are for event discovery only unless their fixture ID
 *   is explicitly approved in `APPROVED_API_FIXTURE_TICKETS` below.
 */

export interface ApprovedTicketListingRule {
  apiFixtureId: number;
  imageUrl?: string;
  description?: string;
  tiers: TicketTier[];
}

export const DEFAULT_TICKET_TIERS: TicketTier[] = [
  {
    id: "standard",
    name: "Standard",
    description: "Upper or lower tier general admission seating with clear pitch sightlines.",
    perks: [
      "Allocated stadium seat",
      "Digital PDF / QR e-ticket delivery",
      "Seats seated together for pairs",
    ],
    priceNgn: 25000,
    availabilityLabel: "Demo Allocation Available",
  },
  {
    id: "premium",
    name: "Premium",
    description: "Central longside lower/mid-tier vantage point close to the touchline.",
    perks: [
      "Longside central view",
      "Dedicated stadium gate entry",
      "Priority WhatsApp concierge support",
    ],
    priceNgn: 45000,
    availabilityLabel: "Limited Demo Allocation",
  },
  {
    id: "vip",
    name: "VIP Hospitality",
    description: "Executive lounge access with padded seating and pre-match hospitality.",
    perks: [
      "Executive padded matchday seats",
      "Complimentary lounge refreshments",
      "Fast-track VIP entrance & concierge",
    ],
    priceNgn: 75000,
    availabilityLabel: "Exclusive Demo Allocation",
  },
];

export const BUSINESS_CONFIG = {
  brand: {
    name: "PITCHSIDE",
    fullName: "Pitchside Matchday Exchange",
    announcementBar: "Your next matchday experience starts here.",
    trustBadge: "Your matchday starts with us.",
    tagline: "Curated European & international football matchday tickets with direct human verification.",
    aboutText:
      "Pitchside connects travelling supporters and matchday enthusiasts with verified stadium allocations across Europe's premier competitions. Every order is manually verified and dispatched directly to your inbox.",
    copyrightYear: 2026,
  },
  timezone: "Africa/Lagos",
  currency: {
    code: "NGN",
    symbol: "₦",
    locale: "en-NG",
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
    bankName: "[OWNER BANK] — Zenith Bank Plc (Demo)",
    accountName: "[OWNER ACCOUNT NAME] — Pitchside Matchday Services",
    accountNumber: "[OWNER ACCOUNT NUMBER] — 1029384756",
    paymentNotice:
      "Transfer the exact amount to the account details above. After making payment, contact our team with your payment confirmation and order reference. Your ticket will be verified and delivered to your email manually.",
  },
  /**
   * Standard ticket tiers used when approving live API-Football fixtures
   * or overriding pricing per fixture.
   */
  defaultTicketTiers: DEFAULT_TICKET_TIERS,
  /**
   * Manually approved API-Football fixture IDs.
   * Only fixtures listed here (or curated demonstration matches below) display
   * a "View Tickets" / "Buy Ticket" action. All other API fixtures remain discovery-only.
   */
  approvedApiFixtures: [
    // Add real API-Football fixture IDs here once approved for sale, e.g.:
    // { apiFixtureId: 1208021, tiers: DEFAULT_TICKET_TIERS }
  ] as ApprovedTicketListingRule[],
} as const;

export const TRENDING_COMPETITIONS: Array<{
  label: string;
  filterKey: Exclude<CompetitionFilterKey, "all" | "other">;
  leagueId: number;
}> = [
  { label: "Premier League", filterKey: "premier-league", leagueId: 39 },
  { label: "Champions League", filterKey: "champions-league", leagueId: 2 },
  { label: "La Liga", filterKey: "la-liga", leagueId: 140 },
  { label: "Serie A", filterKey: "serie-a", leagueId: 135 },
  { label: "Bundesliga", filterKey: "bundesliga", leagueId: 78 },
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

export function createCustomTiers(prices: Record<TicketCategoryId, number>): TicketTier[] {
  return DEFAULT_TICKET_TIERS.map((tier) => ({
    ...tier,
    priceNgn: prices[tier.id],
  }));
}

/**
 * DEMONSTRATION MATCHES
 * ---------------------------------------------------------------------------
 * Curated sample listings used to demonstrate ticket discovery, pricing,
 * checkout, and manual payment verification when no live API-Football approved
 * matches are active or when API-Football is not configured.
 */
export const DEMONSTRATION_MATCHES: NormalizedFixture[] = [
  {
    id: "demo-1001",
    apiFixtureId: 1001,
    competition: {
      id: 39,
      name: "Premier League",
      country: "England",
      logo: "https://media.api-sports.io/football/leagues/39.png",
      filterKey: "premier-league",
    },
    homeTeam: {
      id: 42,
      name: "Arsenal",
      shortName: "ARS",
      logo: "https://media.api-sports.io/football/teams/42.png",
      monogram: "ARS",
      accentColor: "#c23b3b",
    },
    awayTeam: {
      id: 49,
      name: "Chelsea",
      shortName: "CHE",
      logo: "https://media.api-sports.io/football/teams/49.png",
      monogram: "CHE",
      accentColor: "#09575c",
    },
    kickoffIso: "2026-12-05T17:30:00Z",
    venue: {
      name: "Emirates Stadium",
      city: "London",
      country: "England",
    },
    phase: "upcoming",
    statusShort: "NS",
    statusLong: "Not Started",
    elapsedMinutes: null,
    goals: { home: null, away: null },
    imageUrl: "/images/match-premier.jpg",
    description:
      "North vs. West London clash under late-afternoon lights at Emirates Stadium. Secure allocated seating together in home-neutral or hospitality tiers with manual ticket verification and email dispatch.",
    isDemonstration: true,
    ticketsApproved: true,
    ticketTiers: createCustomTiers({
      standard: 25000,
      premium: 45000,
      vip: 75000,
    }),
  },
  {
    id: "demo-1002",
    apiFixtureId: 1002,
    competition: {
      id: 2,
      name: "Champions League",
      country: "Europe",
      logo: "https://media.api-sports.io/football/leagues/2.png",
      filterKey: "champions-league",
    },
    homeTeam: {
      id: 541,
      name: "Real Madrid",
      shortName: "RMA",
      logo: "https://media.api-sports.io/football/teams/541.png",
      monogram: "RMA",
      accentColor: "#09575c",
    },
    awayTeam: {
      id: 50,
      name: "Manchester City",
      shortName: "MCI",
      logo: "https://media.api-sports.io/football/teams/50.png",
      monogram: "MCI",
      accentColor: "#2cc7a1",
    },
    kickoffIso: "2026-12-09T20:00:00Z",
    venue: {
      name: "Estadio Santiago Bernabéu",
      city: "Madrid",
      country: "Spain",
    },
    phase: "upcoming",
    statusShort: "NS",
    statusLong: "Not Started",
    elapsedMinutes: null,
    goals: { home: null, away: null },
    imageUrl: "/images/match-ucl.jpg",
    description:
      "European heavyweight fixture under the floodlights of Madrid. High-demand Champions League league-phase encounter with curated Standard, Premium Longside, and VIP Hospitality passes.",
    isDemonstration: true,
    ticketsApproved: true,
    ticketTiers: createCustomTiers({
      standard: 35000,
      premium: 60000,
      vip: 95000,
    }),
  },
  {
    id: "demo-1003",
    apiFixtureId: 1003,
    competition: {
      id: 140,
      name: "La Liga",
      country: "Spain",
      logo: "https://media.api-sports.io/football/leagues/140.png",
      filterKey: "la-liga",
    },
    homeTeam: {
      id: 529,
      name: "FC Barcelona",
      shortName: "BAR",
      logo: "https://media.api-sports.io/football/teams/529.png",
      monogram: "BAR",
      accentColor: "#095c51",
    },
    awayTeam: {
      id: 530,
      name: "Atlético Madrid",
      shortName: "ATM",
      logo: "https://media.api-sports.io/football/teams/530.png",
      monogram: "ATM",
      accentColor: "#c23b3b",
    },
    kickoffIso: "2026-12-12T20:00:00Z",
    venue: {
      name: "Spotify Camp Nou",
      city: "Barcelona",
      country: "Spain",
    },
    phase: "upcoming",
    statusShort: "NS",
    statusLong: "Not Started",
    elapsedMinutes: null,
    goals: { home: null, away: null },
    imageUrl: "/images/match-derby.jpg",
    description:
      "An electric Saturday night showdown in Catalonia as Barcelona host Atlético Madrid. Manual bank transfer verification ensures verified mobile PDF/QR e-tickets prior to kickoff.",
    isDemonstration: true,
    ticketsApproved: true,
    ticketTiers: createCustomTiers({
      standard: 25000,
      premium: 45000,
      vip: 75000,
    }),
  },
  {
    id: "demo-1004",
    apiFixtureId: 1004,
    competition: {
      id: 135,
      name: "Serie A",
      country: "Italy",
      logo: "https://media.api-sports.io/football/leagues/135.png",
      filterKey: "serie-a",
    },
    homeTeam: {
      id: 489,
      name: "AC Milan",
      shortName: "MIL",
      logo: "https://media.api-sports.io/football/teams/489.png",
      monogram: "MIL",
      accentColor: "#c23b3b",
    },
    awayTeam: {
      id: 505,
      name: "Inter Milan",
      shortName: "INT",
      logo: "https://media.api-sports.io/football/teams/505.png",
      monogram: "INT",
      accentColor: "#09575c",
    },
    kickoffIso: "2026-12-13T19:45:00Z",
    venue: {
      name: "Stadio Giuseppe Meazza (San Siro)",
      city: "Milan",
      country: "Italy",
    },
    phase: "upcoming",
    statusShort: "NS",
    statusLong: "Not Started",
    elapsedMinutes: null,
    goals: { home: null, away: null },
    imageUrl: "/images/match-derby.jpg",
    description:
      "The iconic Derby della Madonnina in Milan. Experience one of world football's fiercest atmospheres from curated tiered seating with dedicated matchday WhatsApp support.",
    isDemonstration: true,
    ticketsApproved: true,
    ticketTiers: createCustomTiers({
      standard: 28000,
      premium: 48000,
      vip: 82000,
    }),
  },
  {
    id: "demo-1005",
    apiFixtureId: 1005,
    competition: {
      id: 78,
      name: "Bundesliga",
      country: "Germany",
      logo: "https://media.api-sports.io/football/leagues/78.png",
      filterKey: "bundesliga",
    },
    homeTeam: {
      id: 157,
      name: "Bayern Munich",
      shortName: "BAY",
      logo: "https://media.api-sports.io/football/teams/157.png",
      monogram: "BAY",
      accentColor: "#c23b3b",
    },
    awayTeam: {
      id: 165,
      name: "Borussia Dortmund",
      shortName: "BVB",
      logo: "https://media.api-sports.io/football/teams/165.png",
      monogram: "BVB",
      accentColor: "#09575c",
    },
    kickoffIso: "2026-12-19T17:30:00Z",
    venue: {
      name: "Allianz Arena",
      city: "Munich",
      country: "Germany",
    },
    phase: "upcoming",
    statusShort: "NS",
    statusLong: "Not Started",
    elapsedMinutes: null,
    goals: { home: null, away: null },
    imageUrl: "/images/hero-stadium.jpg",
    description:
      "Der Klassiker in Bavaria. Two German titans collide under the illuminated Allianz Arena facade. Tickets are manually confirmed and dispatched electronically after bank verification.",
    isDemonstration: true,
    ticketsApproved: true,
    ticketTiers: createCustomTiers({
      standard: 25000,
      premium: 45000,
      vip: 75000,
    }),
  },
  {
    id: "demo-1006",
    apiFixtureId: 1006,
    competition: {
      id: 61,
      name: "Ligue 1",
      country: "France",
      logo: "https://media.api-sports.io/football/leagues/61.png",
      filterKey: "other",
    },
    homeTeam: {
      id: 85,
      name: "Paris Saint-Germain",
      shortName: "PSG",
      logo: "https://media.api-sports.io/football/teams/85.png",
      monogram: "PSG",
      accentColor: "#09575c",
    },
    awayTeam: {
      id: 81,
      name: "Olympique de Marseille",
      shortName: "OM",
      logo: "https://media.api-sports.io/football/teams/81.png",
      monogram: "OM",
      accentColor: "#2cc7a1",
    },
    kickoffIso: "2026-12-20T19:45:00Z",
    venue: {
      name: "Parc des Princes",
      city: "Paris",
      country: "France",
    },
    phase: "upcoming",
    statusShort: "NS",
    statusLong: "Not Started",
    elapsedMinutes: null,
    goals: { home: null, away: null },
    imageUrl: "/images/match-ucl.jpg",
    description:
      "Le Classique under Parisian lights at Parc des Princes. Standard, Premium, and VIP Lounge allocations available for manual booking verification.",
    isDemonstration: true,
    ticketsApproved: true,
    ticketTiers: createCustomTiers({
      standard: 25000,
      premium: 45000,
      vip: 75000,
    }),
  },
];
