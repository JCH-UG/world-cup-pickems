import {
  bracketSlots,
  EXPECTED_COMPLETED_GROUP_MATCHES_PER_TEAM,
  expectedRemainingGroupFixtures,
  fixtures,
  lastResultsUpdated,
  lastUpdated,
  teams,
  type BracketSlot,
  type Fixture,
  type GroupId,
  type ExpectedRemainingFixture,
  type Team
} from "@/data/worldCup2026";
import type { ExternalStanding } from "@/lib/qualification";

export type DataSourceProvider = "api-football" | "manual-fallback";

export type WorldCupData = {
  provider: DataSourceProvider;
  sourceName: string;
  sourceUrl?: string;
  sourceLastUpdated: string;
  lastUpdated: string;
  lastResultsUpdated: string;
  expectedCompletedGroupMatchesPerTeam: number;
  expectedRemainingGroupFixtures: ExpectedRemainingFixture[];
  teams: Team[];
  fixtures: Fixture[];
  bracketSlots: BracketSlot[];
  externalStandings?: ExternalStanding[];
  providerMessage?: string;
};

type ApiFootballTeam = {
  team: {
    id: number;
    name: string;
    code?: string | null;
    country?: string;
    logo?: string;
  };
};

type ApiFootballFixture = {
  fixture: {
    id: number;
    date: string;
    status: { short: string };
  };
  league: { round?: string };
  teams: {
    home: { id: number; name: string; logo?: string };
    away: { id: number; name: string; logo?: string };
  };
  goals: {
    home: number | null;
    away: number | null;
  };
};

type ApiFootballStanding = {
  rank: number;
  team: { id: number; name: string };
  group: string;
  all: { played: number; win: number; draw: number; lose: number; goals: { for: number; against: number } };
  goalsDiff: number;
  points: number;
};

const GROUP_PATTERN = /Group\s+([A-L])/i;
const DEFAULT_API_FOOTBALL_LEAGUE_ID = "1";
const DEFAULT_API_FOOTBALL_SEASON = "2026";

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function groupFromApi(value?: string): GroupId | undefined {
  const match = value?.match(GROUP_PATTERN);
  return match?.[1] as GroupId | undefined;
}

function codeToFlagCode(code?: string | null) {
  if (!code || code.length < 2) return undefined;
  return code.slice(0, 2).toUpperCase();
}

const fallbackTeamOverrides = new Map(
  teams
    .filter((team) => team.statusOverride)
    .map((team) => [slugify(team.name), team.statusOverride])
);

export function getFallbackWorldCupData(message?: string): WorldCupData {
  return {
    provider: "manual-fallback",
    sourceName: "Manual JSON fallback",
    sourceLastUpdated: lastUpdated,
    lastUpdated,
    lastResultsUpdated,
    expectedCompletedGroupMatchesPerTeam: EXPECTED_COMPLETED_GROUP_MATCHES_PER_TEAM,
    expectedRemainingGroupFixtures,
    teams,
    fixtures,
    bracketSlots,
    providerMessage: message
  };
}

async function apiFootballRequest<T>(path: string, params: Record<string, string>, apiKey: string): Promise<T> {
  const url = new URL(`https://v3.football.api-sports.io/${path}`);
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));

  const response = await fetch(url, {
    headers: { "x-apisports-key": apiKey },
    next: { revalidate: 300 }
  });

  if (!response.ok) {
    throw new Error(`API-Football ${path} request failed with ${response.status}`);
  }

  return response.json() as Promise<T>;
}

function buildTeams(apiTeams: ApiFootballTeam[], standings: ApiFootballStanding[]): Team[] {
  const groupByTeamId = new Map<number, GroupId>();
  standings.forEach((standing) => {
    const group = groupFromApi(standing.group);
    if (group) groupByTeamId.set(standing.team.id, group);
  });

  return apiTeams.flatMap((entry) => {
    const group = groupByTeamId.get(entry.team.id);
    if (!group) return [];

    return [
      {
        id: String(entry.team.id),
        name: entry.team.name,
        flagCode: codeToFlagCode(entry.team.code),
        logoUrl: entry.team.logo,
        badgeFallback: entry.team.code ?? entry.team.name.slice(0, 3).toUpperCase(),
        group,
        strength: 50,
        statusOverride: fallbackTeamOverrides.get(slugify(entry.team.name))
      }
    ];
  });
}

function buildFixtures(apiFixtures: ApiFootballFixture[]): Fixture[] {
  return apiFixtures.flatMap((entry) => {
    const group = groupFromApi(entry.league.round);
    if (!group) return [];

    const isPlayed = ["FT", "AET", "PEN"].includes(entry.fixture.status.short);
    return [
      {
        id: String(entry.fixture.id),
        group,
        homeTeamId: String(entry.teams.home.id),
        awayTeamId: String(entry.teams.away.id),
        kickoff: entry.fixture.date,
        played: isPlayed,
        ...(isPlayed && typeof entry.goals.home === "number" && typeof entry.goals.away === "number"
          ? { homeScore: entry.goals.home, awayScore: entry.goals.away }
          : {})
      }
    ];
  });
}

function buildExternalStandings(apiStandings: ApiFootballStanding[]): ExternalStanding[] {
  return apiStandings.map((standing) => ({
    teamId: String(standing.team.id),
    played: standing.all.played,
    wins: standing.all.win,
    draws: standing.all.draw,
    losses: standing.all.lose,
    goalsFor: standing.all.goals.for,
    goalsAgainst: standing.all.goals.against,
    goalDifference: standing.goalsDiff,
    points: standing.points
  }));
}

export async function fetchApiFootballWorldCupData(): Promise<WorldCupData> {
  const apiKey = process.env.API_FOOTBALL_KEY;
  if (!apiKey) {
    throw new Error("API_FOOTBALL_KEY is not configured.");
  }

  const league = process.env.API_FOOTBALL_LEAGUE_ID ?? DEFAULT_API_FOOTBALL_LEAGUE_ID;
  const season = process.env.API_FOOTBALL_SEASON ?? DEFAULT_API_FOOTBALL_SEASON;
  const params = { league, season };

  const [teamsResponse, fixturesResponse, standingsResponse] = await Promise.all([
    apiFootballRequest<{ response: ApiFootballTeam[] }>("teams", params, apiKey),
    apiFootballRequest<{ response: ApiFootballFixture[] }>("fixtures", params, apiKey),
    apiFootballRequest<{ response: Array<{ league: { standings: ApiFootballStanding[][] } }> }>(
      "standings",
      params,
      apiKey
    )
  ]);

  const standings = standingsResponse.response.flatMap((entry) => entry.league.standings.flat());
  const normalizedTeams = buildTeams(teamsResponse.response, standings);
  const normalizedFixtures = buildFixtures(fixturesResponse.response);

  if (normalizedTeams.length === 0 || normalizedFixtures.length === 0) {
    throw new Error("API-Football returned no usable World Cup group data.");
  }

  const now = new Date().toISOString();
  return {
    provider: "api-football",
    sourceName: "API-Football",
    sourceUrl: "https://www.api-football.com/documentation-v3",
    sourceLastUpdated: now,
    lastUpdated: now,
    lastResultsUpdated: now,
    expectedCompletedGroupMatchesPerTeam: Math.min(
      3,
      Math.max(...buildExternalStandings(standings).map((standing) => standing.played), 0)
    ),
    expectedRemainingGroupFixtures,
    teams: normalizedTeams,
    fixtures: normalizedFixtures,
    bracketSlots,
    externalStandings: buildExternalStandings(standings)
  };
}

export async function getWorldCupDataServer(): Promise<WorldCupData> {
  try {
    return await fetchApiFootballWorldCupData();
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown data-source error.";
    return getFallbackWorldCupData(`Using fallback data because API sync failed: ${message}`);
  }
}
