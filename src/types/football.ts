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
  priceUsd: number;
  availabilityLabel: string;
}

export interface TeamInfo {
  id: number | string;
  name: string;
  shortName: string;
  logo: string;
  monogram: string;
  accentColor: string;
}

export interface CompetitionInfo {
  id: number | string;
  slug?: string;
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
  externalId: string;
  sourceProvider: "espn" | "api-football";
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
  ticketsApproved: boolean;
  ticketTiers: TicketTier[];
}

export interface ApiLeagueSummary {
  id: string;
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
  unitPriceUsd: number;
  quantity: number;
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
  unitPriceUsd: number;
  quantity: number;
  totalAmountUsd: number;
  status: "PENDING PAYMENT VERIFICATION";
}
