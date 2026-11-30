export type CompetitionFilterKey =
  | "all"
  | "premier-league"
  | "champions-league"
  | "la-liga"
  | "serie-a"
  | "bundesliga"
  | "other";

export type TicketCategoryId = "standard" | "premium" | "vip";

export interface TicketTier {
  id: TicketCategoryId;
  name: string;
  description: string;
  perks: string[];
  priceNgn: number;
  availabilityLabel: string;
}

export interface TeamInfo {
  id: number;
  name: string;
  shortName: string;
  logo: string;
  monogram: string;
  accentColor: string;
}

export interface CompetitionInfo {
  id: number;
  name: string;
  country: string;
  logo: string;
  filterKey: Exclude<CompetitionFilterKey, "all">;
}

export interface VenueInfo {
  name: string;
  city: string;
  country: string;
}

export type FixturePhase = "upcoming" | "live" | "completed";

export interface NormalizedFixture {
  id: string;
  apiFixtureId: number;
  competition: CompetitionInfo;
  homeTeam: TeamInfo;
  awayTeam: TeamInfo;
  kickoffIso: string;
  venue: VenueInfo;
  phase: FixturePhase;
  statusShort: string;
  statusLong: string;
  elapsedMinutes: number | null;
  goals: {
    home: number | null;
    away: number | null;
  };
  imageUrl: string;
  description: string;
  isDemonstration: boolean;
  /**
   * Only fixtures explicitly approved in business.ts carry ticket tiers and allow checkout.
   * Unapproved API-Football fixtures remain discovery-only.
   */
  ticketsApproved: boolean;
  ticketTiers: TicketTier[];
}

export interface ApiLeagueSummary {
  id: number;
  name: string;
  country: string;
  logo: string;
  season: number;
  filterKey: Exclude<CompetitionFilterKey, "all">;
}

export interface CheckoutSelection {
  matchId: string;
  matchTitle: string;
  competitionName: string;
  kickoffIso: string;
  venueName: string;
  venueCity: string;
  categoryId: TicketCategoryId;
  categoryName: string;
  unitPriceNgn: number;
  quantity: number;
  isDemonstration: boolean;
}

export interface LocalOrderRecord {
  reference: string;
  createdAtIso: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  matchId: string;
  matchTitle: string;
  competitionName: string;
  kickoffIso: string;
  venueDisplay: string;
  categoryId: TicketCategoryId;
  categoryName: string;
  unitPriceNgn: number;
  quantity: number;
  totalAmountNgn: number;
  status: "PENDING PAYMENT VERIFICATION";
  isDemonstration: boolean;
}
