import { BUSINESS_CONFIG } from "@/config/business";
import type {
  ApiLeagueSummary,
  CompetitionFilterKey,
  FixturePhase,
  NormalizedFixture,
} from "@/types/football";
import { formatLagosDateKey } from "@/lib/format";

const ESPN_BASE_URL = "https://site.api.espn.com/apis/site/v2/sports/soccer";
const API_SPORTS_BASE_URL = "https://v3.football.api-sports.io";
const CACHE_PREFIX = "pitchside_live_cache_v2:";

const LIVE_CACHE_TTL_MS = 60 * 1000; // 60 seconds
const UPCOMING_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const LEAGUES_CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

interface MemoryCacheEntry<T> {
  data: T;
  expiresAt: number;
  cachedAtIso: string;
}

const memoryCache = new Map<string, MemoryCacheEntry<unknown>>();

export interface ApiFetchResult<T> {
  data: T;
  status: "ok" | "error";
  errorMessage?: string;
  cachedAtIso: string;
  fromCache: boolean;
  provider: "espn" | "api-football";
}

export function getApiFootballKey(): string {
  const key = process.env.NEXT_PUBLIC_API_FOOTBALL_KEY ?? "";
  if (!key || key === "your_api_football_key_here") {
    return "";
  }
  return key.trim();
}

export function isApiFootballConfigured(): boolean {
  return getApiFootballKey().length > 0;
}

function readCache<T>(key: string): MemoryCacheEntry<T> | null {
  const now = Date.now();
  const mem = memoryCache.get(key) as MemoryCacheEntry<T> | undefined;
  if (mem && mem.expiresAt > now) {
    return mem;
  }
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(`${CACHE_PREFIX}${key}`);
      if (raw) {
        const parsed = JSON.parse(raw) as MemoryCacheEntry<T>;
        if (parsed.expiresAt > now) {
          memoryCache.set(key, parsed);
          return parsed;
        }
        window.localStorage.removeItem(`${CACHE_PREFIX}${key}`);
      }
    } catch {
      // Ignore storage errors
    }
  }
  return null;
}

function writeCache<T>(
  key: string,
  data: T,
  ttlMs: number
): MemoryCacheEntry<T> {
  const entry: MemoryCacheEntry<T> = {
    data,
    expiresAt: Date.now() + ttlMs,
    cachedAtIso: new Date().toISOString(),
  };
  memoryCache.set(key, entry);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(entry));
    } catch {
      // Ignore quota errors
    }
  }
  return entry;
}

function mapSlugOrIdToFilterKey(
  slugOrId: string | number
): Exclude<CompetitionFilterKey, "all"> {
  const val = String(slugOrId).toLowerCase();
  if (val === "39" || val === "eng.1" || val.includes("english-premier-league")) {
    return "premier-league";
  }
  if (
    val === "2" ||
    val === "uefa.champions" ||
    val.includes("champions-league")
  ) {
    return "champions-league";
  }
  if (val === "140" || val === "esp.1" || val.includes("laliga")) {
    return "la-liga";
  }
  if (val === "135" || val === "ita.1" || val.includes("serie-a")) {
    return "serie-a";
  }
  if (val === "78" || val === "ger.1" || val.includes("bundesliga")) {
    return "bundesliga";
  }
  return "other";
}

function pickStadiumImage(
  filterKey: Exclude<CompetitionFilterKey, "all">
): string {
  switch (filterKey) {
    case "premier-league":
      return "/images/match-premier.jpg";
    case "champions-league":
      return "/images/match-ucl.jpg";
    case "la-liga":
    case "serie-a":
      return "/images/match-derby.jpg";
    default:
      return "/images/hero-stadium.jpg";
  }
}

function buildTeamMonogram(name: string): string {
  const cleaned = name.replace(/[^A-Za-z0-9 ]/g, "").trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length === 0) return "FC";
  if (words.length === 1) return words[0].slice(0, 3).toUpperCase();
  return words
    .slice(0, 3)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

function resolveTicketsForFixture(
  externalId: string,
  phase: FixturePhase
): {
  ticketsApproved: boolean;
  ticketTiers: NormalizedFixture["ticketTiers"];
  imageUrlOverride?: string;
  descriptionOverride?: string;
} {
  if (phase !== "upcoming") {
    return { ticketsApproved: false, ticketTiers: [] };
  }

  const override = BUSINESS_CONFIG.approvedFixtureOverrides.find(
    (item) => item.externalId === externalId
  );

  if (override) {
    return {
      ticketsApproved: true,
      ticketTiers: override.tiers,
      imageUrlOverride: override.imageUrl,
      descriptionOverride: override.description,
    };
  }

  if (BUSINESS_CONFIG.requireManualWhitelist) {
    return { ticketsApproved: false, ticketTiers: [] };
  }

  return {
    ticketsApproved: true,
    ticketTiers: BUSINESS_CONFIG.defaultTicketTiers,
  };
}

// ---------------------------------------------------------------------------
// ESPN PUBLIC SOCCER API TYPES & NORMALIZATION (No API Key Required, CORS *)
// ---------------------------------------------------------------------------

interface EspnTeamLogo {
  href?: string;
}

interface EspnCompetitor {
  id: string;
  homeAway: "home" | "away";
  score?: string;
  team: {
    id: string;
    abbreviation?: string;
    displayName: string;
    shortDisplayName?: string;
    logo?: string;
    logos?: EspnTeamLogo[];
    color?: string;
  };
}

interface EspnEvent {
  id: string;
  date: string;
  name: string;
  season?: {
    year?: number;
    slug?: string;
  };
  competitions: Array<{
    id: string;
    date: string;
    altGameNote?: string;
    venue?: {
      fullName?: string;
      address?: {
        city?: string;
        country?: string;
      };
    };
    competitors: EspnCompetitor[];
    status?: {
      displayClock?: string;
      type?: {
        state?: "pre" | "in" | "post";
        description?: string;
        shortDetail?: string;
      };
    };
  }>;
  status?: {
    displayClock?: string;
    type?: {
      state?: "pre" | "in" | "post";
      description?: string;
      shortDetail?: string;
    };
  };
  venue?: {
    displayName?: string;
  };
}

interface EspnLeagueMeta {
  id?: string;
  name?: string;
  abbreviation?: string;
  slug?: string;
  logos?: Array<{ href?: string }>;
  calendar?: Array<string | { startDate?: string; entries?: Array<{ startDate?: string }> }>;
}

interface EspnScoreboardResponse {
  leagues?: EspnLeagueMeta[];
  events?: EspnEvent[];
}

const ESPN_LEAGUE_CATALOG: Array<{
  slug: string;
  name: string;
  country: string;
  logo: string;
  filterKey: Exclude<CompetitionFilterKey, "all">;
}> = [
  {
    slug: "eng.1",
    name: "Premier League",
    country: "England",
    logo: "https://a.espncdn.com/i/leaguelogos/soccer/500/23.png",
    filterKey: "premier-league",
  },
  {
    slug: "uefa.champions",
    name: "UEFA Champions League",
    country: "Europe",
    logo: "https://a.espncdn.com/i/leaguelogos/soccer/500/2.png",
    filterKey: "champions-league",
  },
  {
    slug: "esp.1",
    name: "La Liga",
    country: "Spain",
    logo: "https://a.espncdn.com/i/leaguelogos/soccer/500/15.png",
    filterKey: "la-liga",
  },
  {
    slug: "ita.1",
    name: "Serie A",
    country: "Italy",
    logo: "https://a.espncdn.com/i/leaguelogos/soccer/500/12.png",
    filterKey: "serie-a",
  },
  {
    slug: "ger.1",
    name: "Bundesliga",
    country: "Germany",
    logo: "https://a.espncdn.com/i/leaguelogos/soccer/500/10.png",
    filterKey: "bundesliga",
  },
  {
    slug: "fra.1",
    name: "Ligue 1",
    country: "France",
    logo: "https://a.espncdn.com/i/leaguelogos/soccer/500/9.png",
    filterKey: "other",
  },
  {
    slug: "uefa.europa",
    name: "UEFA Europa League",
    country: "Europe",
    logo: "https://a.espncdn.com/i/leaguelogos/soccer/500/2310.png",
    filterKey: "other",
  },
];

function inferLeagueMetaFromEvent(
  event: EspnEvent,
  leagueMeta?: EspnLeagueMeta
): {
  id: string;
  slug: string;
  name: string;
  country: string;
  logo: string;
  filterKey: Exclude<CompetitionFilterKey, "all">;
} {
  const slug = leagueMeta?.slug ?? "";
  const matched =
    ESPN_LEAGUE_CATALOG.find((l) => l.slug === slug) ??
    ESPN_LEAGUE_CATALOG.find((l) =>
      (event.season?.slug ?? "").toLowerCase().includes(l.filterKey)
    );

  const compName =
    matched?.name ??
    leagueMeta?.abbreviation ??
    leagueMeta?.name ??
    event.competitions[0]?.altGameNote ??
    "International Football";

  const filterKey = matched
    ? matched.filterKey
    : mapSlugOrIdToFilterKey(slug || event.season?.slug || compName);

  const logo =
    leagueMeta?.logos?.[0]?.href ??
    matched?.logo ??
    "https://a.espncdn.com/i/leaguelogos/soccer/500/23.png";

  return {
    id: leagueMeta?.id ?? slug ?? compName,
    slug: slug || matched?.slug || "all",
    name: compName,
    country: matched?.country ?? "International",
    logo,
    filterKey,
  };
}

function normalizeEspnEvent(
  event: EspnEvent,
  leagueMeta?: EspnLeagueMeta
): NormalizedFixture | null {
  const competitionBlock = event.competitions?.[0];
  if (!competitionBlock || !competitionBlock.competitors?.length) return null;

  const home =
    competitionBlock.competitors.find((c) => c.homeAway === "home") ??
    competitionBlock.competitors[0];
  const away =
    competitionBlock.competitors.find((c) => c.homeAway === "away") ??
    competitionBlock.competitors[1];

  if (!home || !away) return null;

  const statusObj = event.status ?? competitionBlock.status;
  const state = statusObj?.type?.state ?? "pre";
  const phase: FixturePhase =
    state === "in" ? "live" : state === "post" ? "completed" : "upcoming";

  const compInfo = inferLeagueMetaFromEvent(event, leagueMeta);
  const ticketRule = resolveTicketsForFixture(event.id, phase);

  const parseScore = (raw?: string): number | null => {
    if (phase === "upcoming" || raw === undefined || raw === "") return null;
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  };

  const parseClockMinutes = (clock?: string): number | null => {
    if (phase !== "live" || !clock) return null;
    const match = clock.match(/\d+/);
    return match ? Number(match[0]) : null;
  };

  const venueName =
    competitionBlock.venue?.fullName ||
    event.venue?.displayName ||
    "Stadium Confirmed";
  const venueCity =
    competitionBlock.venue?.address?.city || compInfo.country || "Europe";
  const venueCountry =
    competitionBlock.venue?.address?.country || compInfo.country || "";

  const homeLogo =
    home.team.logo ??
    (Array.isArray(home.team.logos) ? home.team.logos[0]?.href : undefined) ??
    "";
  const awayLogo =
    away.team.logo ??
    (Array.isArray(away.team.logos) ? away.team.logos[0]?.href : undefined) ??
    "";

  return {
    id: `espn-${event.id}`,
    externalId: event.id,
    sourceProvider: "espn",
    competition: compInfo,
    homeTeam: {
      id: home.team.id,
      name: home.team.displayName,
      shortName:
        home.team.abbreviation || buildTeamMonogram(home.team.displayName),
      logo: homeLogo,
      monogram:
        home.team.abbreviation || buildTeamMonogram(home.team.displayName),
      accentColor: home.team.color ? `#${home.team.color}` : "#09575c",
    },
    awayTeam: {
      id: away.team.id,
      name: away.team.displayName,
      shortName:
        away.team.abbreviation || buildTeamMonogram(away.team.displayName),
      logo: awayLogo,
      monogram:
        away.team.abbreviation || buildTeamMonogram(away.team.displayName),
      accentColor: away.team.color ? `#${away.team.color}` : "#095c51",
    },
    kickoffIso: event.date,
    venue: {
      name: venueName,
      city: venueCity,
      country: venueCountry,
    },
    phase,
    statusShort: statusObj?.type?.shortDetail ?? "Scheduled",
    statusLong: statusObj?.type?.description ?? "Scheduled",
    elapsedMinutes: parseClockMinutes(statusObj?.displayClock),
    goals: {
      home: parseScore(home.score),
      away: parseScore(away.score),
    },
    imageUrl:
      ticketRule.imageUrlOverride ?? pickStadiumImage(compInfo.filterKey),
    description:
      ticketRule.descriptionOverride ??
      `${home.team.displayName} vs ${away.team.displayName} in ${compInfo.name} at ${venueName}, ${venueCity}. Real matchday schedule verified via ESPN Soccer API (${BUSINESS_CONFIG.timezone} display timezone).`,
    ticketsApproved: ticketRule.ticketsApproved,
    ticketTiers: ticketRule.ticketTiers,
  };
}

async function fetchEspnScoreboard(
  leagueSlug: string,
  dateYyyyMmDd?: string
): Promise<EspnScoreboardResponse | null> {
  const dateParam = dateYyyyMmDd
    ? `?dates=${dateYyyyMmDd.replaceAll("-", "")}`
    : "";
  const url = `${ESPN_BASE_URL}/${leagueSlug}/scoreboard${dateParam}`;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    return (await res.json()) as EspnScoreboardResponse;
  } catch {
    return null;
  }
}

function getNextTuesdayWednesdayKeys(fromDateKey: string): string[] {
  const base = new Date(`${fromDateKey}T12:00:00Z`);
  const results: string[] = [];
  for (let offset = 0; offset <= 14 && results.length < 3; offset++) {
    const d = new Date(base.getTime() + offset * 86_400_000);
    const day = d.getUTCDay();
    if (day === 2 || day === 3) {
      results.push(d.toISOString().slice(0, 10));
    }
  }
  return results;
}

function getNextThursdayKeys(fromDateKey: string): string[] {
  const base = new Date(`${fromDateKey}T12:00:00Z`);
  const results: string[] = [];
  for (let offset = 0; offset <= 14 && results.length < 2; offset++) {
    const d = new Date(base.getTime() + offset * 86_400_000);
    if (d.getUTCDay() === 4) {
      results.push(d.toISOString().slice(0, 10));
    }
  }
  return results;
}

// ---------------------------------------------------------------------------
// API-FOOTBALL OPTIONAL SUPPORT (Used if NEXT_PUBLIC_API_FOOTBALL_KEY is set)
// ---------------------------------------------------------------------------

interface RawApiFootballFixture {
  fixture: {
    id: number;
    date: string;
    venue?: { name?: string | null; city?: string | null };
    status: { short: string; long: string; elapsed: number | null };
  };
  league: { id: number; name: string; country: string; logo: string };
  teams: {
    home: { id: number; name: string; logo: string };
    away: { id: number; name: string; logo: string };
  };
  goals: { home: number | null; away: number | null };
}

function normalizeApiFootballFixture(
  raw: RawApiFootballFixture
): NormalizedFixture {
  const filterKey = mapSlugOrIdToFilterKey(raw.league.id);
  const liveCodes = new Set([
    "1H",
    "HT",
    "2H",
    "ET",
    "BT",
    "P",
    "SUSP",
    "INT",
    "LIVE",
  ]);
  const completedCodes = new Set([
    "FT",
    "AET",
    "PEN",
    "PST",
    "CANC",
    "ABD",
    "AWD",
    "WO",
  ]);
  const phase: FixturePhase = liveCodes.has(raw.fixture.status.short)
    ? "live"
    : completedCodes.has(raw.fixture.status.short)
      ? "completed"
      : "upcoming";

  const ticketRule = resolveTicketsForFixture(String(raw.fixture.id), phase);

  return {
    id: `api-${raw.fixture.id}`,
    externalId: String(raw.fixture.id),
    sourceProvider: "api-football",
    competition: {
      id: raw.league.id,
      name: raw.league.name,
      country: raw.league.country,
      logo: raw.league.logo,
      filterKey,
    },
    homeTeam: {
      id: raw.teams.home.id,
      name: raw.teams.home.name,
      shortName: buildTeamMonogram(raw.teams.home.name),
      logo: raw.teams.home.logo,
      monogram: buildTeamMonogram(raw.teams.home.name),
      accentColor: "#09575c",
    },
    awayTeam: {
      id: raw.teams.away.id,
      name: raw.teams.away.name,
      shortName: buildTeamMonogram(raw.teams.away.name),
      logo: raw.teams.away.logo,
      monogram: buildTeamMonogram(raw.teams.away.name),
      accentColor: "#095c51",
    },
    kickoffIso: raw.fixture.date,
    venue: {
      name: raw.fixture.venue?.name || "Venue Confirmed",
      city: raw.fixture.venue?.city || raw.league.country,
      country: raw.league.country,
    },
    phase,
    statusShort: raw.fixture.status.short,
    statusLong: raw.fixture.status.long,
    elapsedMinutes: raw.fixture.status.elapsed,
    goals: { home: raw.goals.home, away: raw.goals.away },
    imageUrl: ticketRule.imageUrlOverride ?? pickStadiumImage(filterKey),
    description:
      ticketRule.descriptionOverride ??
      `${raw.teams.home.name} vs ${raw.teams.away.name} in ${raw.league.name}. Fixture schedule retrieved via API-Football (${BUSINESS_CONFIG.timezone} display timezone).`,
    ticketsApproved: ticketRule.ticketsApproved,
    ticketTiers: ticketRule.ticketTiers,
  };
}

// ---------------------------------------------------------------------------
// PUBLIC FETCH FUNCTIONS
// ---------------------------------------------------------------------------

export async function fetchLiveFixtures(
  forceRefresh = false
): Promise<ApiFetchResult<NormalizedFixture[]>> {
  const cacheKey = "fixtures:live";
  if (!forceRefresh) {
    const cached = readCache<NormalizedFixture[]>(cacheKey);
    if (cached) {
      return {
        data: cached.data,
        status: "ok",
        cachedAtIso: cached.cachedAtIso,
        fromCache: true,
        provider: isApiFootballConfigured() ? "api-football" : "espn",
      };
    }
  }

  // Optional API-Football if key provided
  const apiKey = getApiFootballKey();
  if (apiKey) {
    try {
      const res = await fetch(`${API_SPORTS_BASE_URL}/fixtures?live=all`, {
        headers: { "x-apisports-key": apiKey },
      });
      if (res.ok) {
        const json = (await res.json()) as {
          response?: RawApiFootballFixture[];
        };
        const liveList = (json.response ?? [])
          .map(normalizeApiFootballFixture)
          .filter((f) => f.phase === "live");
        const saved = writeCache(cacheKey, liveList, LIVE_CACHE_TTL_MS);
        return {
          data: liveList,
          status: "ok",
          cachedAtIso: saved.cachedAtIso,
          fromCache: false,
          provider: "api-football",
        };
      }
    } catch {
      // Fallback seamlessly to ESPN public API below
    }
  }

  // Default: ESPN Public Soccer API (Global live scoreboard, no key required)
  const scoreboard = await fetchEspnScoreboard("all");
  if (!scoreboard) {
    return {
      data: [],
      status: "error",
      errorMessage: "Unable to reach live football scoreboard right now.",
      cachedAtIso: new Date().toISOString(),
      fromCache: false,
      provider: "espn",
    };
  }

  const liveFixtures = (scoreboard.events ?? [])
    .map((evt) => normalizeEspnEvent(evt))
    .filter((item): item is NormalizedFixture =>
      Boolean(item && item.phase === "live")
    );

  const saved = writeCache(cacheKey, liveFixtures, LIVE_CACHE_TTL_MS);
  return {
    data: liveFixtures,
    status: "ok",
    cachedAtIso: saved.cachedAtIso,
    fromCache: false,
    provider: "espn",
  };
}

export async function fetchUpcomingFixtures(
  selectedDate?: string,
  forceRefresh = false
): Promise<ApiFetchResult<NormalizedFixture[]>> {
  const todayKey = formatLagosDateKey(new Date().toISOString());
  const cacheKey = selectedDate
    ? `fixtures:upcoming:date:${selectedDate}`
    : `fixtures:upcoming:default:${todayKey}`;

  if (!forceRefresh) {
    const cached = readCache<NormalizedFixture[]>(cacheKey);
    if (cached) {
      return {
        data: cached.data,
        status: "ok",
        cachedAtIso: cached.cachedAtIso,
        fromCache: true,
        provider: "espn",
      };
    }
  }

  // Optional API-Football for date queries if configured
  const apiKey = getApiFootballKey();
  if (apiKey && selectedDate) {
    try {
      const res = await fetch(
        `${API_SPORTS_BASE_URL}/fixtures?date=${encodeURIComponent(
          selectedDate
        )}&timezone=${encodeURIComponent(BUSINESS_CONFIG.timezone)}`,
        { headers: { "x-apisports-key": apiKey } }
      );
      if (res.ok) {
        const json = (await res.json()) as {
          response?: RawApiFootballFixture[];
        };
        if (json.response && json.response.length > 0) {
          const list = json.response
            .map(normalizeApiFootballFixture)
            .filter((f) => f.phase === "upcoming");
          const saved = writeCache(cacheKey, list, UPCOMING_CACHE_TTL_MS);
          return {
            data: list,
            status: "ok",
            cachedAtIso: saved.cachedAtIso,
            fromCache: false,
            provider: "api-football",
          };
        }
      }
    } catch {
      // Fall back cleanly to ESPN
    }
  }

  const resultsMap = new Map<string, NormalizedFixture>();

  const collectFromScoreboard = (
    board: EspnScoreboardResponse | null,
    fallbackSlug?: string
  ) => {
    if (!board?.events) return;
    const meta = board.leagues?.[0] ?? (fallbackSlug ? { slug: fallbackSlug } : undefined);
    for (const evt of board.events) {
      const norm = normalizeEspnEvent(evt, meta);
      if (norm && norm.phase === "upcoming") {
        resultsMap.set(norm.externalId, norm);
      }
    }
  };

  if (selectedDate) {
    const boards = await Promise.all([
      ...ESPN_LEAGUE_CATALOG.map((l) =>
        fetchEspnScoreboard(l.slug, selectedDate).then((b) => ({
          slug: l.slug,
          b,
        }))
      ),
      fetchEspnScoreboard("all", selectedDate).then((b) => ({
        slug: "all",
        b,
      })),
    ]);

    for (const entry of boards) {
      // Add league-specific fixtures first so they have exact league logos/names
      if (entry.slug !== "all") {
        collectFromScoreboard(entry.b, entry.slug);
      }
    }
    const allEntry = boards.find((e) => e.slug === "all");
    if (allEntry?.b?.events) {
      for (const evt of allEntry.b.events) {
        if (!resultsMap.has(evt.id)) {
          const norm = normalizeEspnEvent(evt);
          if (norm && norm.phase === "upcoming") {
            resultsMap.set(norm.externalId, norm);
          }
        }
      }
    }
  } else {
    // 1. Fetch current default scoreboard for each flagship league
    const initialBoards = await Promise.all(
      ESPN_LEAGUE_CATALOG.map(async (league) => ({
        league,
        board: await fetchEspnScoreboard(league.slug),
      }))
    );

    const followUpPromises: Array<Promise<void>> = [];

    for (const { league, board } of initialBoards) {
      collectFromScoreboard(board, league.slug);

      // Extract next 2 upcoming matchday dates from each league's calendar
      const calendar = board?.leagues?.[0]?.calendar ?? [];
      const stringDates = calendar
        .filter((item): item is string => typeof item === "string")
        .map((iso) => iso.slice(0, 10))
        .filter((dateKey) => dateKey >= todayKey);

      const uniqueDates = Array.from(new Set(stringDates)).slice(0, 2);

      // Champions League & Europa League use "list" calendars, so query upcoming Tue/Wed/Thu
      const targetDates =
        uniqueDates.length > 0
          ? uniqueDates
          : league.slug === "uefa.champions"
            ? getNextTuesdayWednesdayKeys(todayKey)
            : league.slug === "uefa.europa"
              ? getNextThursdayKeys(todayKey)
              : [];

      for (const dKey of targetDates) {
        followUpPromises.push(
          fetchEspnScoreboard(league.slug, dKey).then((nextBoard) => {
            collectFromScoreboard(nextBoard, league.slug);
          })
        );
      }
    }

    await Promise.all(followUpPromises);
  }

  const sorted = Array.from(resultsMap.values()).sort(
    (a, b) => new Date(a.kickoffIso).getTime() - new Date(b.kickoffIso).getTime()
  );

  if (sorted.length === 0 && !selectedDate) {
    return {
      data: [],
      status: "error",
      errorMessage:
        "Unable to load upcoming fixtures from the football API right now. Please try refreshing.",
      cachedAtIso: new Date().toISOString(),
      fromCache: false,
      provider: "espn",
    };
  }

  const saved = writeCache(cacheKey, sorted, UPCOMING_CACHE_TTL_MS);
  return {
    data: sorted,
    status: "ok",
    cachedAtIso: saved.cachedAtIso,
    fromCache: false,
    provider: "espn",
  };
}

export async function fetchLeagues(
  forceRefresh = false
): Promise<ApiFetchResult<ApiLeagueSummary[]>> {
  const cacheKey = "leagues:all";
  if (!forceRefresh) {
    const cached = readCache<ApiLeagueSummary[]>(cacheKey);
    if (cached) {
      return {
        data: cached.data,
        status: "ok",
        cachedAtIso: cached.cachedAtIso,
        fromCache: true,
        provider: "espn",
      };
    }
  }

  const extraSlugs = [
    ...ESPN_LEAGUE_CATALOG,
    {
      slug: "ned.1",
      name: "Eredivisie",
      country: "Netherlands",
      logo: "https://a.espncdn.com/i/leaguelogos/soccer/500/11.png",
      filterKey: "other" as const,
    },
    {
      slug: "por.1",
      name: "Primeira Liga",
      country: "Portugal",
      logo: "https://a.espncdn.com/i/leaguelogos/soccer/500/14.png",
      filterKey: "other" as const,
    },
    {
      slug: "usa.1",
      name: "Major League Soccer (MLS)",
      country: "USA & Canada",
      logo: "https://a.espncdn.com/i/leaguelogos/soccer/500/19.png",
      filterKey: "other" as const,
    },
    {
      slug: "eng.2",
      name: "EFL Championship",
      country: "England",
      logo: "https://a.espncdn.com/i/leaguelogos/soccer/500/24.png",
      filterKey: "other" as const,
    },
  ];

  const mapped: ApiLeagueSummary[] = extraSlugs.map((item) => ({
    id: item.slug,
    name: item.name,
    country: item.country,
    logo: item.logo,
    season: 2026,
    filterKey: item.filterKey,
  }));

  const saved = writeCache(cacheKey, mapped, LEAGUES_CACHE_TTL_MS);
  return {
    data: mapped,
    status: "ok",
    cachedAtIso: saved.cachedAtIso,
    fromCache: false,
    provider: "espn",
  };
}

interface EspnSummaryResponse {
  header?: {
    id: string;
    league?: EspnLeagueMeta;
    season?: { year?: number; slug?: string };
    competitions?: Array<{
      id: string;
      date: string;
      competitors: Array<{
        id: string;
        homeAway: "home" | "away";
        score?: string;
        team: {
          id: string;
          abbreviation?: string;
          displayName: string;
          logos?: EspnTeamLogo[];
          color?: string;
        };
      }>;
      status?: {
        displayClock?: string;
        type?: {
          state?: "pre" | "in" | "post";
          description?: string;
          shortDetail?: string;
        };
      };
    }>;
  };
  gameInfo?: {
    venue?: {
      fullName?: string;
      address?: {
        city?: string;
        country?: string;
      };
    };
  };
}

export async function fetchFixtureById(
  idOrSlug: string
): Promise<ApiFetchResult<NormalizedFixture | null>> {
  const cacheKey = `fixture:id:${idOrSlug}`;
  const cached = readCache<NormalizedFixture>(cacheKey);
  if (cached) {
    return {
      data: cached.data,
      status: "ok",
      cachedAtIso: cached.cachedAtIso,
      fromCache: true,
      provider: cached.data.sourceProvider,
    };
  }

  // Handle API-Football explicit prefix when API key is configured
  if (idOrSlug.startsWith("api-") && isApiFootballConfigured()) {
    const numericId = Number(idOrSlug.replace(/^api-/, ""));
    try {
      const res = await fetch(
        `${API_SPORTS_BASE_URL}/fixtures?id=${numericId}&timezone=${encodeURIComponent(
          BUSINESS_CONFIG.timezone
        )}`,
        { headers: { "x-apisports-key": getApiFootballKey() } }
      );
      if (res.ok) {
        const json = (await res.json()) as {
          response?: RawApiFootballFixture[];
        };
        if (json.response?.[0]) {
          const norm = normalizeApiFootballFixture(json.response[0]);
          const saved = writeCache(cacheKey, norm, UPCOMING_CACHE_TTL_MS);
          return {
            data: norm,
            status: "ok",
            cachedAtIso: saved.cachedAtIso,
            fromCache: false,
            provider: "api-football",
          };
        }
      }
    } catch {
      // Fall through
    }
  }

  const eventId = idOrSlug.replace(/^(espn-|api-)/, "");
  try {
    const res = await fetch(`${ESPN_BASE_URL}/all/summary?event=${encodeURIComponent(eventId)}`);
    if (!res.ok) {
      return {
        data: null,
        status: "error",
        errorMessage: "Match fixture could not be found.",
        cachedAtIso: new Date().toISOString(),
        fromCache: false,
        provider: "espn",
      };
    }

    const summary = (await res.json()) as EspnSummaryResponse;
    const comp = summary.header?.competitions?.[0];
    if (!summary.header || !comp) {
      return {
        data: null,
        status: "error",
        errorMessage: "Match details unavailable.",
        cachedAtIso: new Date().toISOString(),
        fromCache: false,
        provider: "espn",
      };
    }

    const syntheticEvent: EspnEvent = {
      id: summary.header.id,
      date: comp.date,
      name: comp.competitors.map((c) => c.team.displayName).join(" vs "),
      season: summary.header.season,
      competitions: [
        {
          id: comp.id,
          date: comp.date,
          venue: summary.gameInfo?.venue,
          competitors: comp.competitors.map((c) => ({
            ...c,
            team: {
              ...c.team,
              logo: c.team.logos?.[0]?.href,
            },
          })),
          status: comp.status,
        },
      ],
      status: comp.status,
    };

    const normalized = normalizeEspnEvent(syntheticEvent, summary.header.league);
    if (!normalized) {
      return {
        data: null,
        status: "error",
        errorMessage: "Unable to parse match fixture.",
        cachedAtIso: new Date().toISOString(),
        fromCache: false,
        provider: "espn",
      };
    }

    const saved = writeCache(cacheKey, normalized, UPCOMING_CACHE_TTL_MS);
    return {
      data: normalized,
      status: "ok",
      cachedAtIso: saved.cachedAtIso,
      fromCache: false,
      provider: "espn",
    };
  } catch {
    return {
      data: null,
      status: "error",
      errorMessage: "Network error loading match details.",
      cachedAtIso: new Date().toISOString(),
      fromCache: false,
      provider: "espn",
    };
  }
}
