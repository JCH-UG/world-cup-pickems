import type { Team } from "@/data/worldCup2026";

type FlaggableTeam = Pick<Team, "badgeFallback" | "flagCode" | "flagEmoji">;

function countryCodeToEmoji(code: string) {
  const normalized = code.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(normalized)) return undefined;

  return String.fromCodePoint(...normalized.split("").map((char) => 127397 + char.charCodeAt(0)));
}

export function getTeamFlag(team: FlaggableTeam) {
  if (team.flagEmoji) return team.flagEmoji;
  if (team.flagCode) return countryCodeToEmoji(team.flagCode) ?? team.badgeFallback;
  return team.badgeFallback;
}

export function hasFlagEmoji(team: FlaggableTeam) {
  return Boolean(team.flagEmoji || (team.flagCode && countryCodeToEmoji(team.flagCode)));
}

