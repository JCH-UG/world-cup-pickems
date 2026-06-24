import {
  bracketSlots as fallbackBracketSlots,
  EXPECTED_COMPLETED_GROUP_MATCHES_PER_TEAM,
  expectedRemainingGroupFixtures as fallbackExpectedRemainingGroupFixtures,
  fixtures as fallbackFixtures,
  lastResultsUpdated as fallbackLastResultsUpdated,
  teams as fallbackTeams,
  type BracketSlot,
  type ExpectedRemainingFixture,
  type Fixture,
  type GroupId,
  type Team
} from "@/data/worldCup2026";
import type { WorldCupData } from "@/lib/worldCupDataSource";
import { getTeamFlag, hasFlagEmoji } from "@/lib/teamFlags";

export type DisplayStatus = "group-winner" | "qualified" | "alive" | "at-risk" | "eliminated";

export type CalculatedStanding = {
  teamId: string;
  group: GroupId;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
  groupPosition: number;
};

export type ExternalStanding = Pick<
  CalculatedStanding,
  "teamId" | "played" | "wins" | "draws" | "losses" | "goalsFor" | "goalsAgainst" | "goalDifference" | "points"
>;

export type DataWarning = {
  fixtureId: string;
  message: string;
};

export type TeamBoardRow = Team & {
  status: DisplayStatus;
  statusLabel: string;
  manualStatusLabel?: string;
  groupPosition: number;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  points: number;
  goalsAgainst: number;
  goalDifference: number;
  goalsFor: number;
  nextOpponent?: string;
  nextFixtureKickoff?: string;
  roundOf32Opponent?: string;
  projectedOpponent: string;
  strength: number;
  defaultRankScore: number;
};

export type ThirdPlaceRow = CalculatedStanding & {
  rank: number;
  teamName: string;
  teamFlag: string;
  teamFlagIsEmoji: boolean;
  currentlyQualifies: boolean;
};

export type FixtureAuditRow = {
  group: GroupId;
  teamId: string;
  teamName: string;
  teamFlag: string;
  teamFlagIsEmoji: boolean;
  playedMatches: number;
  completedOpponents: string[];
  nextOpponent?: string;
  nextFixtureKickoff?: string;
  validationStatus: "OK" | "Warning";
  warnings: string[];
};

type GroupOutcome = {
  group: GroupId;
  standings: CalculatedStanding[];
};

type TeamPossibility = {
  possiblePositions: Set<number>;
  possibleThirdRows: CalculatedStanding[];
};

export type BoardData = Pick<
  WorldCupData,
  | "teams"
  | "fixtures"
  | "bracketSlots"
  | "lastResultsUpdated"
  | "expectedCompletedGroupMatchesPerTeam"
  | "expectedRemainingGroupFixtures"
  | "externalStandings"
>;

const GROUPS: GroupId[] = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"];
const MATCHES_PER_GROUP = 3;

function fallbackBoardData(): BoardData {
  return {
    teams: fallbackTeams,
    fixtures: fallbackFixtures,
    bracketSlots: fallbackBracketSlots,
    lastResultsUpdated: fallbackLastResultsUpdated,
    expectedCompletedGroupMatchesPerTeam: EXPECTED_COMPLETED_GROUP_MATCHES_PER_TEAM,
    expectedRemainingGroupFixtures: fallbackExpectedRemainingGroupFixtures
  };
}

function resolveData(data?: BoardData): BoardData {
  return data ?? fallbackBoardData();
}

function getTeamMap(data: BoardData) {
  return new Map(data.teams.map((team) => [team.id, team]));
}

function emptyStanding(team: Team): CalculatedStanding {
  return {
    teamId: team.id,
    group: team.group,
    played: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    goalDifference: 0,
    points: 0,
    groupPosition: 0
  };
}

function sortStandings(teamById: Map<string, Team>, a: CalculatedStanding, b: CalculatedStanding) {
  return (
    b.points - a.points ||
    b.goalDifference - a.goalDifference ||
    b.goalsFor - a.goalsFor ||
    teamById.get(a.teamId)!.name.localeCompare(teamById.get(b.teamId)!.name)
  );
}

function fixtureScoreIsPresent(fixture: Fixture) {
  return typeof fixture.homeScore === "number" && typeof fixture.awayScore === "number";
}

function isFixtureValidForStandings(data: BoardData, fixture: Fixture) {
  const teamById = getTeamMap(data);
  const homeTeam = teamById.get(fixture.homeTeamId);
  const awayTeam = teamById.get(fixture.awayTeamId);

  return (
    fixture.played &&
    fixtureScoreIsPresent(fixture) &&
    homeTeam &&
    awayTeam &&
    homeTeam.group === fixture.group &&
    awayTeam.group === fixture.group
  );
}

function applyResult(standingsByTeam: Map<string, CalculatedStanding>, fixture: Fixture) {
  const homeStanding = standingsByTeam.get(fixture.homeTeamId);
  const awayStanding = standingsByTeam.get(fixture.awayTeamId);
  if (!homeStanding || !awayStanding || !fixtureScoreIsPresent(fixture)) return;

  const homeScore = fixture.homeScore!;
  const awayScore = fixture.awayScore!;

  homeStanding.played += 1;
  awayStanding.played += 1;
  homeStanding.goalsFor += homeScore;
  homeStanding.goalsAgainst += awayScore;
  awayStanding.goalsFor += awayScore;
  awayStanding.goalsAgainst += homeScore;

  if (homeScore > awayScore) {
    homeStanding.wins += 1;
    awayStanding.losses += 1;
    homeStanding.points += 3;
  } else if (homeScore < awayScore) {
    awayStanding.wins += 1;
    homeStanding.losses += 1;
    awayStanding.points += 3;
  } else {
    homeStanding.draws += 1;
    awayStanding.draws += 1;
    homeStanding.points += 1;
    awayStanding.points += 1;
  }
}

function cloneStanding(standing: CalculatedStanding): CalculatedStanding {
  return { ...standing };
}

function cloneStandingsByTeam(standings: CalculatedStanding[]) {
  return new Map(standings.map((standing) => [standing.teamId, cloneStanding(standing)]));
}

function applyHypotheticalResult(
  standingsByTeam: Map<string, CalculatedStanding>,
  fixture: Fixture,
  homeScore: number,
  awayScore: number
) {
  applyResult(standingsByTeam, { ...fixture, played: true, homeScore, awayScore });
}

function getGroupStandingsFromRows(data: BoardData, rows: CalculatedStanding[], group: GroupId) {
  const teamById = getTeamMap(data);
  return rows.filter((standing) => standing.group === group).sort((a, b) => sortStandings(teamById, a, b));
}

export function getCalculatedStandings(inputData?: BoardData) {
  const data = resolveData(inputData);
  const standingsByTeam = new Map(data.teams.map((team) => [team.id, emptyStanding(team)]));
  const countedPairs = new Set<string>();

  data.fixtures.forEach((fixture) => {
    const pairKey = [fixture.group, fixture.homeTeamId, fixture.awayTeamId].sort().join(":");
    if (!isFixtureValidForStandings(data, fixture) || countedPairs.has(pairKey)) return;
    countedPairs.add(pairKey);
    applyResult(standingsByTeam, fixture);
  });

  const standings = Array.from(standingsByTeam.values()).map((standing) => ({
    ...standing,
    goalDifference: standing.goalsFor - standing.goalsAgainst
  }));

  GROUPS.forEach((group) => {
    getGroupStandingsFromRows(data, standings, group).forEach((standing, index) => {
      standing.groupPosition = index + 1;
    });
  });

  return standings;
}

function getGroupStandings(data: BoardData, standings: CalculatedStanding[], group: GroupId) {
  return getGroupStandingsFromRows(data, standings, group);
}

function getRemainingGroupFixtures(data: BoardData, group: GroupId) {
  return data.fixtures.filter((fixture) => fixture.group === group && !fixture.played);
}

function simulateGroupOutcomes(data: BoardData, currentStandings: CalculatedStanding[], group: GroupId) {
  const remainingFixtures = getRemainingGroupFixtures(data, group);
  const startingStandings = getGroupStandings(data, currentStandings, group);
  const outcomes: GroupOutcome[] = [];

  function walk(index: number, standingsByTeam: Map<string, CalculatedStanding>) {
    if (index >= remainingFixtures.length) {
      const standings = getGroupStandingsFromRows(
        data,
        Array.from(standingsByTeam.values()).map((standing) => ({
          ...standing,
          goalDifference: standing.goalsFor - standing.goalsAgainst
        })),
        group
      ).map((standing, standingIndex) => ({ ...standing, groupPosition: standingIndex + 1 }));
      outcomes.push({ group, standings });
      return;
    }

    const fixture = remainingFixtures[index];
    [
      [1, 0],
      [0, 0],
      [0, 1]
    ].forEach(([homeScore, awayScore]) => {
      const nextStandings = cloneStandingsByTeam(Array.from(standingsByTeam.values()));
      applyHypotheticalResult(nextStandings, fixture, homeScore, awayScore);
      walk(index + 1, nextStandings);
    });
  }

  walk(0, cloneStandingsByTeam(startingStandings));
  return outcomes.length ? outcomes : [{ group, standings: startingStandings }];
}

function getAllGroupOutcomes(data: BoardData, currentStandings: CalculatedStanding[]) {
  return new Map(GROUPS.map((group) => [group, simulateGroupOutcomes(data, currentStandings, group)]));
}

function buildTeamPossibilities(outcomesByGroup: Map<GroupId, GroupOutcome[]>) {
  const possibilities = new Map<string, TeamPossibility>();

  outcomesByGroup.forEach((outcomes) => {
    outcomes.forEach((outcome) => {
      outcome.standings.forEach((standing) => {
        const entry = possibilities.get(standing.teamId) ?? {
          possiblePositions: new Set<number>(),
          possibleThirdRows: []
        };
        entry.possiblePositions.add(standing.groupPosition);
        if (standing.groupPosition === 3) entry.possibleThirdRows.push(standing);
        possibilities.set(standing.teamId, entry);
      });
    });
  });

  return possibilities;
}

function formatSlot(slot: string) {
  if (slot.startsWith("1")) return `1st Group ${slot.slice(1)}`;
  if (slot.startsWith("2")) return `2nd Group ${slot.slice(1)}`;
  if (slot.startsWith("3")) return `Best 3rd from ${slot.slice(1).split("/").join("/")}`;
  return slot;
}

function getDisplayGroupPosition(team: Team, standing: CalculatedStanding) {
  return team.statusOverride?.confirmedGroupPosition ?? standing.groupPosition;
}

function getSlotForTeam(data: BoardData, standingsByTeam: Map<string, CalculatedStanding>, teamId: string) {
  const standing = standingsByTeam.get(teamId);
  const team = getTeamMap(data).get(teamId);
  if (!standing || !team) return undefined;
  const groupPosition = getDisplayGroupPosition(team, standing);
  if (groupPosition > 3) return undefined;
  return `${groupPosition}${standing.group}`;
}

function findOpponentSlot(data: BoardData, slot: string) {
  const match = data.bracketSlots.find((bracketSlot) => bracketSlot.left === slot || bracketSlot.right === slot);
  if (!match) return undefined;
  return match.left === slot ? match.right : match.left;
}

function getProjectedThirdDestination(data: BoardData, group: GroupId) {
  const candidates = data.bracketSlots.filter((slot) => slot.left.includes("3") || slot.right.includes("3"));
  return candidates.find((slot) => {
    const thirdSide = slot.left.startsWith("3") ? slot.left : slot.right;
    return thirdSide.includes(group);
  });
}

function getTeamFixtures(data: BoardData, teamId: string) {
  return data.fixtures.filter((fixture) => fixture.homeTeamId === teamId || fixture.awayTeamId === teamId);
}

function getOpponentId(fixture: Fixture, teamId: string) {
  if (fixture.homeTeamId === teamId) return fixture.awayTeamId;
  if (fixture.awayTeamId === teamId) return fixture.homeTeamId;
  return undefined;
}

function fixturePairKey(fixture: Pick<Fixture, "group" | "homeTeamId" | "awayTeamId"> | ExpectedRemainingFixture) {
  return `${fixture.group}:${fixture.homeTeamId}:${fixture.awayTeamId}`;
}

function unorderedFixturePairKey(fixture: Pick<Fixture, "group" | "homeTeamId" | "awayTeamId"> | ExpectedRemainingFixture) {
  return `${fixture.group}:${[fixture.homeTeamId, fixture.awayTeamId].sort().join(":")}`;
}

function getAuditedNextFixture(data: BoardData, teamId: string) {
  const team = getTeamMap(data).get(teamId);
  if (!team) return undefined;

  const scheduledFixtures = getTeamFixtures(data, teamId).filter((fixture) => !fixture.played && fixture.group === team.group);
  return scheduledFixtures.length === 1 ? scheduledFixtures[0] : undefined;
}

function getNextOpponent(data: BoardData, teamId: string) {
  const teamById = getTeamMap(data);
  const nextFixture = getAuditedNextFixture(data, teamId);

  if (!nextFixture) return undefined;
  const opponentId = getOpponentId(nextFixture, teamId);
  if (!opponentId) return undefined;
  return teamById.get(opponentId)?.name;
}

function getNextFixtureKickoff(data: BoardData, teamId: string) {
  return getAuditedNextFixture(data, teamId)?.kickoff;
}

function isGroupComplete(data: BoardData, standings: CalculatedStanding[], group: GroupId) {
  return getGroupStandings(data, standings, group).every((standing) => standing.played >= MATCHES_PER_GROUP);
}

function getThirdPlaceRanking(data: BoardData, standings: CalculatedStanding[]) {
  const teamById = getTeamMap(data);
  return GROUPS.map((group) => getGroupStandings(data, standings, group)[2])
    .filter(Boolean)
    .sort((a, b) => sortStandings(teamById, a, b));
}

function compareQualificationRecord(a: CalculatedStanding, b: CalculatedStanding) {
  return b.points - a.points || b.goalDifference - a.goalDifference || b.goalsFor - a.goalsFor;
}

function ranksAbove(candidate: CalculatedStanding, challenger: CalculatedStanding) {
  return compareQualificationRecord(candidate, challenger) > 0;
}

function canThirdPlaceRecordQualify(
  candidate: CalculatedStanding,
  outcomesByGroup: Map<GroupId, GroupOutcome[]>,
  candidateGroup: GroupId
) {
  const groupsThatCanFinishAbove = GROUPS.filter((group) => {
    if (group === candidateGroup) return false;
    const outcomes = outcomesByGroup.get(group) ?? [];
    return outcomes.some((outcome) => {
      const thirdPlace = outcome.standings[2];
      return thirdPlace && ranksAbove(candidate, thirdPlace);
    });
  });

  return groupsThatCanFinishAbove.length < 8;
}

function getStatusFromOverride(team?: Team): DisplayStatus | undefined {
  if (team?.statusOverride?.eliminated) return "eliminated";
  if (team?.statusOverride?.confirmedGroupWinner) return "group-winner";
  if (team?.statusOverride?.confirmedQualified) return "qualified";
  return undefined;
}

function calculateStatus(
  data: BoardData,
  standings: CalculatedStanding[],
  standing: CalculatedStanding,
  possibilities: Map<string, TeamPossibility>,
  outcomesByGroup: Map<GroupId, GroupOutcome[]>
): DisplayStatus {
  const team = getTeamMap(data).get(standing.teamId);
  const overrideStatus = getStatusFromOverride(team);
  if (overrideStatus) return overrideStatus;

  const thirdRank = getThirdPlaceRanking(data, standings).findIndex((third) => third.teamId === standing.teamId) + 1;
  const groupComplete = isGroupComplete(data, standings, standing.group);

  if (groupComplete) {
    if (standing.groupPosition === 1) return "group-winner";
    if (standing.groupPosition === 2 || (standing.groupPosition === 3 && thirdRank > 0 && thirdRank <= 8)) {
      return "qualified";
    }
    return "eliminated";
  }

  const possibility = possibilities.get(standing.teamId);
  const possiblePositions = possibility?.possiblePositions ?? new Set<number>();
  const canFinishTopTwo = Array.from(possiblePositions).some((position) => position <= 2);
  const possibleThirdRows = possibility?.possibleThirdRows ?? [];
  const canQualifyAsThird =
    possibleThirdRows.length > 0 &&
    possibleThirdRows.some(
      (thirdRow) => thirdRow.points >= 3 || canThirdPlaceRecordQualify(thirdRow, outcomesByGroup, standing.group)
    );

  if (!canFinishTopTwo && !canQualifyAsThird) return "eliminated";
  if (standing.groupPosition <= 2 && canFinishTopTwo) return "alive";
  if (standing.groupPosition === 3 && thirdRank > 0 && thirdRank <= 8) return "alive";
  return "at-risk";
}

function getOpponentText(
  data: BoardData,
  standingsByTeam: Map<string, CalculatedStanding>,
  teamId: string,
  position: number,
  status: DisplayStatus
) {
  const slot = getSlotForTeam(data, standingsByTeam, teamId);
  const teamById = getTeamMap(data);
  const team = teamById.get(teamId);
  if (!slot || !team) return "Outside current qualifying slots";

  if (position === 3) {
    const thirdPlaceRow = getThirdPlaceTable(data).find((row) => row.teamId === teamId);
    if (!thirdPlaceRow?.currentlyQualifies) return "Needs best third-place pool";
    const destination = getProjectedThirdDestination(data, team.group);
    if (!destination) return "Best third-place destination TBD";
    const opponentSlot = destination.left.startsWith("3") ? destination.right : destination.left;
    return `${formatSlot(opponentSlot)} as live best-third seed #${thirdPlaceRow.rank}`;
  }

  const opponentSlot = findOpponentSlot(data, slot);
  if (!opponentSlot) return "Round of 32 slot TBD";
  const opponent = data.teams.find((candidate) => getSlotForTeam(data, standingsByTeam, candidate.id) === opponentSlot);
  if (opponent?.statusOverride?.confirmedGroupPosition && (status === "qualified" || status === "group-winner")) {
    return opponent.name;
  }
  return formatSlot(opponentSlot);
}

function getManualStatusLabel(team: Team) {
  if (team.statusOverride?.confirmedGroupWinner) return "Confirmed Group Winner";
  if (team.statusOverride?.confirmedQualified) return "Manually confirmed qualified";
  if (team.statusOverride?.eliminated) return "Manually confirmed eliminated";
  return undefined;
}

function standingsDisagree(calculated: CalculatedStanding, external: ExternalStanding) {
  return (
    calculated.played !== external.played ||
    calculated.wins !== external.wins ||
    calculated.draws !== external.draws ||
    calculated.losses !== external.losses ||
    calculated.goalsFor !== external.goalsFor ||
    calculated.goalsAgainst !== external.goalsAgainst ||
    calculated.goalDifference !== external.goalDifference ||
    calculated.points !== external.points
  );
}

export function getDataWarnings(inputData?: BoardData) {
  const data = resolveData(inputData);
  const teamById = getTeamMap(data);
  const warnings: DataWarning[] = [];
  const fixtureIds = new Set<string>();
  const fixturePairs = new Set<string>();
  const completedMatchesByTeam = new Map(data.teams.map((team) => [team.id, 0]));
  const groupFixturesByTeam = new Map(data.teams.map((team) => [team.id, 0]));
  const scheduledFixtures = data.fixtures.filter((fixture) => !fixture.played);
  const expectedScheduledFixtures = data.expectedRemainingGroupFixtures ?? [];

  if (data.teams.length !== 48) {
    warnings.push({ fixtureId: "teams", message: `Team count is ${data.teams.length}; expected 48.` });
  }

  if (data.fixtures.length === 0) {
    warnings.push({ fixtureId: "fixtures", message: "Fixtures are missing." });
  }

  if (expectedScheduledFixtures.length > 0) {
    const scheduledPairKeys = new Set(scheduledFixtures.map(fixturePairKey));
    const expectedPairKeys = new Set(expectedScheduledFixtures.map(fixturePairKey));
    const scheduledUnorderedKeys = new Set(scheduledFixtures.map(unorderedFixturePairKey));

    expectedScheduledFixtures.forEach((fixture) => {
      const key = fixturePairKey(fixture);
      if (!scheduledPairKeys.has(key)) {
        warnings.push({
          fixtureId: key,
          message: scheduledUnorderedKeys.has(unorderedFixturePairKey(fixture))
            ? "Scheduled fixture has the expected teams but wrong home/away order."
            : "Expected remaining Matchday 3 fixture is missing."
        });
      }
    });

    scheduledFixtures.forEach((fixture) => {
      const key = fixturePairKey(fixture);
      if (!expectedPairKeys.has(key)) {
        warnings.push({ fixtureId: fixture.id, message: "Scheduled fixture is not in the expected Matchday 3 list." });
      }
    });
  }

  data.teams.forEach((team) => {
    if (!team.flagCode && !team.flagEmoji && !team.logoUrl) {
      warnings.push({ fixtureId: team.id, message: "Flag/logo is missing." });
    }
    if (!team.badgeFallback) {
      warnings.push({ fixtureId: team.id, message: "Team code badge fallback is missing." });
    }
  });

  data.fixtures.forEach((fixture) => {
    const homeTeam = teamById.get(fixture.homeTeamId);
    const awayTeam = teamById.get(fixture.awayTeamId);

    if (fixtureIds.has(fixture.id)) warnings.push({ fixtureId: fixture.id, message: "Duplicate fixture id." });
    fixtureIds.add(fixture.id);

    const pairKey = [fixture.group, fixture.homeTeamId, fixture.awayTeamId].sort().join(":");
    if (fixturePairs.has(pairKey)) {
      warnings.push({ fixtureId: fixture.id, message: "Duplicate fixture pairing in the same group." });
    }
    fixturePairs.add(pairKey);

    if (!homeTeam || !awayTeam) {
      warnings.push({ fixtureId: fixture.id, message: "Fixture references an unknown team." });
      return;
    }

    if (homeTeam.group !== fixture.group || awayTeam.group !== fixture.group) {
      warnings.push({ fixtureId: fixture.id, message: "Team appears in a fixture for the wrong group." });
    }

    groupFixturesByTeam.set(fixture.homeTeamId, (groupFixturesByTeam.get(fixture.homeTeamId) ?? 0) + 1);
    groupFixturesByTeam.set(fixture.awayTeamId, (groupFixturesByTeam.get(fixture.awayTeamId) ?? 0) + 1);

    if (fixture.played && !fixtureScoreIsPresent(fixture)) {
      warnings.push({ fixtureId: fixture.id, message: "Completed fixture is missing a score." });
    }
    if (!fixture.played && fixtureScoreIsPresent(fixture)) {
      warnings.push({ fixtureId: fixture.id, message: "Scheduled fixture has a score." });
    }
    if (fixture.played && new Date(fixture.kickoff) > new Date(data.lastResultsUpdated)) {
      warnings.push({ fixtureId: fixture.id, message: "Completed fixture is dated after the last results update." });
    }
    if (fixture.played) {
      completedMatchesByTeam.set(fixture.homeTeamId, (completedMatchesByTeam.get(fixture.homeTeamId) ?? 0) + 1);
      completedMatchesByTeam.set(fixture.awayTeamId, (completedMatchesByTeam.get(fixture.awayTeamId) ?? 0) + 1);
    }
  });

  data.teams.forEach((team) => {
    const completedMatches = completedMatchesByTeam.get(team.id) ?? 0;
    if (completedMatches !== data.expectedCompletedGroupMatchesPerTeam) {
      warnings.push({
        fixtureId: team.id,
        message: `Team has ${completedMatches} completed fixtures; expected ${data.expectedCompletedGroupMatchesPerTeam}.`
      });
    }

    const groupFixtures = groupFixturesByTeam.get(team.id) ?? 0;
    if (groupFixtures !== MATCHES_PER_GROUP) {
      warnings.push({ fixtureId: team.id, message: `Team has ${groupFixtures} group fixtures; expected 3.` });
    }
  });

  getFixtureAuditRows(data).forEach((row) => {
    row.warnings.forEach((warning) => {
      warnings.push({ fixtureId: row.teamId, message: warning });
    });
  });

  if (data.externalStandings?.length) {
    const calculatedByTeam = new Map(getCalculatedStandings(data).map((standing) => [standing.teamId, standing]));
    data.externalStandings.forEach((external) => {
      const calculated = calculatedByTeam.get(external.teamId);
      if (calculated && standingsDisagree(calculated, external)) {
        warnings.push({ fixtureId: external.teamId, message: "External standings disagree with calculated results." });
      }
    });
  }

  return warnings;
}

export function getBoardRows(inputData?: BoardData): TeamBoardRow[] {
  const data = resolveData(inputData);
  const standings = getCalculatedStandings(data);
  const standingsByTeam = new Map(standings.map((standing) => [standing.teamId, standing]));
  const teamById = getTeamMap(data);
  const outcomesByGroup = getAllGroupOutcomes(data, standings);
  const possibilities = buildTeamPossibilities(outcomesByGroup);

  const rows = standings.map((standing) => {
    const team = teamById.get(standing.teamId)!;
    const status = calculateStatus(data, standings, standing, possibilities, outcomesByGroup);
    const groupPosition = getDisplayGroupPosition(team, standing);
    const manualStatusLabel = getManualStatusLabel(team);
    const projectedOpponent = getOpponentText(data, standingsByTeam, team.id, groupPosition, status);

    return {
      ...team,
      status,
      statusLabel: manualStatusLabel ?? getStatusLabel(status),
      manualStatusLabel,
      groupPosition,
      played: standing.played,
      wins: standing.wins,
      draws: standing.draws,
      losses: standing.losses,
      points: standing.points,
      goalsAgainst: standing.goalsAgainst,
      goalDifference: standing.goalDifference,
      goalsFor: standing.goalsFor,
      nextOpponent: getNextOpponent(data, team.id),
      nextFixtureKickoff: getNextFixtureKickoff(data, team.id),
      roundOf32Opponent: status === "qualified" || status === "group-winner" ? projectedOpponent : undefined,
      projectedOpponent,
      strength: team.strength,
      defaultRankScore: team.strength * 100 + standing.points * 3 + standing.goalDifference
    };
  });

  return rows.sort((a, b) => b.defaultRankScore - a.defaultRankScore || a.name.localeCompare(b.name));
}

export function getStatusLabel(status: DisplayStatus) {
  const labels: Record<DisplayStatus, string> = {
    "group-winner": "Confirmed Group Winner",
    qualified: "Confirmed qualified",
    alive: "Can qualify",
    "at-risk": "At risk",
    eliminated: "Eliminated"
  };

  return labels[status];
}

export function getBracketSlotDescriptions(inputData?: BoardData): BracketSlot[] {
  return resolveData(inputData).bracketSlots;
}

export function getThirdPlaceTable(inputData?: BoardData): ThirdPlaceRow[] {
  const data = resolveData(inputData);
  const standings = getCalculatedStandings(data);
  const teamById = getTeamMap(data);

  return getThirdPlaceRanking(data, standings).map((standing, index) => {
    const team = teamById.get(standing.teamId);

    return {
      ...standing,
      rank: index + 1,
      teamName: team?.name ?? standing.teamId,
      teamFlag: team ? getTeamFlag(team) : "",
      teamFlagIsEmoji: team ? hasFlagEmoji(team) : false,
      currentlyQualifies: index < 8
    };
  });
}

export function getFixtureAuditRows(inputData?: BoardData): FixtureAuditRow[] {
  const data = resolveData(inputData);
  const teamById = getTeamMap(data);

  return data.teams
    .slice()
    .sort((a, b) => a.group.localeCompare(b.group) || a.name.localeCompare(b.name))
    .map((team) => {
      const teamFixtures = getTeamFixtures(data, team.id);
      const completedFixtures = teamFixtures.filter((fixture) => fixture.played);
      const scheduledFixtures = teamFixtures.filter((fixture) => !fixture.played && fixture.group === team.group);
      const completedOpponentIds = completedFixtures.flatMap((fixture) => {
        const opponentId = getOpponentId(fixture, team.id);
        return opponentId ? [opponentId] : [];
      });
      const completedOpponents = completedOpponentIds.map((id) => teamById.get(id)?.name ?? id);
      const nextFixture = scheduledFixtures.length === 1 ? scheduledFixtures[0] : undefined;
      const nextOpponentId = nextFixture ? getOpponentId(nextFixture, team.id) : undefined;
      const warnings: string[] = [];

      if (completedFixtures.length !== data.expectedCompletedGroupMatchesPerTeam) {
        warnings.push(
          `Team has ${completedFixtures.length} completed fixtures; expected ${data.expectedCompletedGroupMatchesPerTeam}.`
        );
      }

      if (completedFixtures.length < MATCHES_PER_GROUP && scheduledFixtures.length === 0) {
        warnings.push("Team has no next fixture while group stage is incomplete.");
      }

      if (scheduledFixtures.length > 1) {
        warnings.push("Team has more than one scheduled group fixture remaining.");
      }

      teamFixtures.forEach((fixture) => {
        if (fixture.group !== team.group) warnings.push(`Fixture ${fixture.id} has wrong group.`);
      });

      if (nextOpponentId && completedOpponentIds.includes(nextOpponentId)) {
        warnings.push("Next opponent is already in completed opponents; duplicate matchup.");
      }

      const scheduledOpponentCounts = scheduledFixtures.reduce<Record<string, number>>((counts, fixture) => {
        const opponentId = getOpponentId(fixture, team.id);
        if (!opponentId) return counts;
        counts[opponentId] = (counts[opponentId] ?? 0) + 1;
        return counts;
      }, {});

      Object.entries(scheduledOpponentCounts).forEach(([opponentId, count]) => {
        if (count > 1) {
          warnings.push(`Next opponent ${teamById.get(opponentId)?.name ?? opponentId} appears more than once.`);
        }
      });

      return {
        group: team.group,
        teamId: team.id,
        teamName: team.name,
        teamFlag: getTeamFlag(team),
        teamFlagIsEmoji: hasFlagEmoji(team),
        playedMatches: completedFixtures.length,
        completedOpponents,
        nextOpponent: nextOpponentId ? teamById.get(nextOpponentId)?.name ?? nextOpponentId : undefined,
        nextFixtureKickoff: nextFixture?.kickoff,
        validationStatus: warnings.length ? "Warning" : "OK",
        warnings
      };
    });
}
