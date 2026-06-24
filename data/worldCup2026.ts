export type GroupId =
  | "A"
  | "B"
  | "C"
  | "D"
  | "E"
  | "F"
  | "G"
  | "H"
  | "I"
  | "J"
  | "K"
  | "L";

export type Team = {
  id: string;
  name: string;
  flagCode?: string;
  flagEmoji?: string;
  logoUrl?: string;
  badgeFallback: string;
  group: GroupId;
  strength: number;
  statusOverride?: {
    confirmedQualified?: boolean;
    confirmedGroupWinner?: boolean;
    confirmedGroupPosition?: 1 | 2 | 3 | 4;
    eliminated?: boolean;
  };
};

export type Fixture = {
  id: string;
  group: GroupId;
  homeTeamId: string;
  awayTeamId: string;
  kickoff: string;
  played: boolean;
  homeScore?: number;
  awayScore?: number;
};

export type BracketSlot = {
  match: number;
  left: string;
  right: string;
};

export type ExpectedRemainingFixture = {
  group: GroupId;
  homeTeamId: string;
  awayTeamId: string;
  kickoff: string;
};

export const lastUpdated = "2026-06-24T12:00:00+01:00";
export const lastResultsUpdated = "2026-06-24T12:00:00+01:00";
export const EXPECTED_COMPLETED_GROUP_MATCHES_PER_TEAM = 2;

export const expectedRemainingGroupFixtures: ExpectedRemainingFixture[] = [
  { group: "B", homeTeamId: "switzerland", awayTeamId: "canada", kickoff: "2026-06-24T20:00:00Z" },
  { group: "B", homeTeamId: "bosnia", awayTeamId: "qatar", kickoff: "2026-06-24T20:00:00Z" },
  { group: "C", homeTeamId: "scotland", awayTeamId: "brazil", kickoff: "2026-06-24T20:00:00Z" },
  { group: "C", homeTeamId: "morocco", awayTeamId: "haiti", kickoff: "2026-06-24T20:00:00Z" },
  { group: "A", homeTeamId: "czechia", awayTeamId: "mexico", kickoff: "2026-06-24T20:00:00Z" },
  { group: "A", homeTeamId: "south-africa", awayTeamId: "south-korea", kickoff: "2026-06-24T20:00:00Z" },
  { group: "E", homeTeamId: "ecuador", awayTeamId: "germany", kickoff: "2026-06-25T20:00:00Z" },
  { group: "E", homeTeamId: "curacao", awayTeamId: "ivory-coast", kickoff: "2026-06-25T20:00:00Z" },
  { group: "F", homeTeamId: "tunisia", awayTeamId: "netherlands", kickoff: "2026-06-25T20:00:00Z" },
  { group: "F", homeTeamId: "japan", awayTeamId: "sweden", kickoff: "2026-06-25T20:00:00Z" },
  { group: "D", homeTeamId: "turkey", awayTeamId: "united-states", kickoff: "2026-06-25T20:00:00Z" },
  { group: "D", homeTeamId: "paraguay", awayTeamId: "australia", kickoff: "2026-06-25T20:00:00Z" },
  { group: "I", homeTeamId: "norway", awayTeamId: "france", kickoff: "2026-06-26T20:00:00Z" },
  { group: "I", homeTeamId: "senegal", awayTeamId: "iraq", kickoff: "2026-06-26T20:00:00Z" },
  { group: "H", homeTeamId: "uruguay", awayTeamId: "spain", kickoff: "2026-06-26T20:00:00Z" },
  { group: "H", homeTeamId: "cabo-verde", awayTeamId: "saudi-arabia", kickoff: "2026-06-26T20:00:00Z" },
  { group: "G", homeTeamId: "new-zealand", awayTeamId: "belgium", kickoff: "2026-06-26T20:00:00Z" },
  { group: "G", homeTeamId: "egypt", awayTeamId: "iran", kickoff: "2026-06-26T20:00:00Z" },
  { group: "L", homeTeamId: "panama", awayTeamId: "england", kickoff: "2026-06-27T20:00:00Z" },
  { group: "L", homeTeamId: "croatia", awayTeamId: "ghana", kickoff: "2026-06-27T20:00:00Z" },
  { group: "K", homeTeamId: "colombia", awayTeamId: "portugal", kickoff: "2026-06-27T20:00:00Z" },
  { group: "K", homeTeamId: "dr-congo", awayTeamId: "uzbekistan", kickoff: "2026-06-27T20:00:00Z" },
  { group: "J", homeTeamId: "jordan", awayTeamId: "argentina", kickoff: "2026-06-27T20:00:00Z" },
  { group: "J", homeTeamId: "algeria", awayTeamId: "austria", kickoff: "2026-06-27T20:00:00Z" }
];

// Manual strength is a 1-100 pickems helper rating. Replace it later with
// odds, FIFA ranking, Elo, or another power rating if you add a live source.
export const teams: Team[] = [
  {
    id: "mexico",
    name: "Mexico",
    flagCode: "MX",
    badgeFallback: "MEX",
    group: "A",
    strength: 82,
    statusOverride: { confirmedQualified: true, confirmedGroupWinner: true, confirmedGroupPosition: 1 }
  },
  { id: "south-africa", name: "South Africa", flagCode: "ZA", badgeFallback: "RSA", group: "A", strength: 68 },
  { id: "south-korea", name: "South Korea", flagCode: "KR", badgeFallback: "KOR", group: "A", strength: 77 },
  { id: "czechia", name: "Czechia", flagCode: "CZ", badgeFallback: "CZE", group: "A", strength: 72 },
  { id: "canada", name: "Canada", flagCode: "CA", badgeFallback: "CAN", group: "B", strength: 74 },
  { id: "switzerland", name: "Switzerland", flagCode: "CH", badgeFallback: "SUI", group: "B", strength: 81 },
  { id: "qatar", name: "Qatar", flagCode: "QA", badgeFallback: "QAT", group: "B", strength: 66 },
  { id: "bosnia", name: "Bosnia and Herzegovina", flagCode: "BA", badgeFallback: "BIH", group: "B", strength: 71 },
  { id: "brazil", name: "Brazil", flagCode: "BR", badgeFallback: "BRA", group: "C", strength: 94 },
  { id: "morocco", name: "Morocco", flagCode: "MA", badgeFallback: "MAR", group: "C", strength: 84 },
  { id: "scotland", name: "Scotland", flagEmoji: "🏴󠁧󠁢󠁳󠁣󠁴󠁿", badgeFallback: "SCO", group: "C", strength: 73 },
  { id: "haiti", name: "Haiti", flagCode: "HT", badgeFallback: "HAI", group: "C", strength: 58 },
  {
    id: "united-states",
    name: "United States",
    flagCode: "US",
    badgeFallback: "USA",
    group: "D",
    strength: 79,
    statusOverride: { confirmedQualified: true, confirmedGroupWinner: true, confirmedGroupPosition: 1 }
  },
  { id: "paraguay", name: "Paraguay", flagCode: "PY", badgeFallback: "PAR", group: "D", strength: 71 },
  { id: "australia", name: "Australia", flagCode: "AU", badgeFallback: "AUS", group: "D", strength: 73 },
  { id: "turkey", name: "Turkey", flagCode: "TR", badgeFallback: "TUR", group: "D", strength: 78 },
  {
    id: "germany",
    name: "Germany",
    flagCode: "DE",
    badgeFallback: "GER",
    group: "E",
    strength: 90,
    statusOverride: { confirmedQualified: true, confirmedGroupWinner: true, confirmedGroupPosition: 1 }
  },
  { id: "ecuador", name: "Ecuador", flagCode: "EC", badgeFallback: "ECU", group: "E", strength: 76 },
  { id: "ivory-coast", name: "Ivory Coast", flagCode: "CI", badgeFallback: "CIV", group: "E", strength: 74 },
  { id: "curacao", name: "Curacao", flagCode: "CW", badgeFallback: "CUW", group: "E", strength: 52 },
  { id: "netherlands", name: "Netherlands", flagCode: "NL", badgeFallback: "NED", group: "F", strength: 88 },
  { id: "japan", name: "Japan", flagCode: "JP", badgeFallback: "JPN", group: "F", strength: 82 },
  { id: "sweden", name: "Sweden", flagCode: "SE", badgeFallback: "SWE", group: "F", strength: 77 },
  { id: "tunisia", name: "Tunisia", flagCode: "TN", badgeFallback: "TUN", group: "F", strength: 67 },
  { id: "belgium", name: "Belgium", flagCode: "BE", badgeFallback: "BEL", group: "G", strength: 84 },
  { id: "egypt", name: "Egypt", flagCode: "EG", badgeFallback: "EGY", group: "G", strength: 75 },
  { id: "iran", name: "Iran", flagCode: "IR", badgeFallback: "IRN", group: "G", strength: 72 },
  { id: "new-zealand", name: "New Zealand", flagCode: "NZ", badgeFallback: "NZL", group: "G", strength: 61 },
  { id: "spain", name: "Spain", flagCode: "ES", badgeFallback: "ESP", group: "H", strength: 91 },
  { id: "uruguay", name: "Uruguay", flagCode: "UY", badgeFallback: "URU", group: "H", strength: 83 },
  { id: "saudi-arabia", name: "Saudi Arabia", flagCode: "SA", badgeFallback: "KSA", group: "H", strength: 67 },
  { id: "cabo-verde", name: "Cabo Verde", flagCode: "CV", badgeFallback: "CPV", group: "H", strength: 62 },
  { id: "france", name: "France", flagCode: "FR", badgeFallback: "FRA", group: "I", strength: 93 },
  { id: "senegal", name: "Senegal", flagCode: "SN", badgeFallback: "SEN", group: "I", strength: 80 },
  { id: "norway", name: "Norway", flagCode: "NO", badgeFallback: "NOR", group: "I", strength: 78 },
  { id: "iraq", name: "Iraq", flagCode: "IQ", badgeFallback: "IRQ", group: "I", strength: 64 },
  {
    id: "argentina",
    name: "Argentina",
    flagCode: "AR",
    badgeFallback: "ARG",
    group: "J",
    strength: 95,
    statusOverride: { confirmedQualified: true, confirmedGroupWinner: true, confirmedGroupPosition: 1 }
  },
  { id: "algeria", name: "Algeria", flagCode: "DZ", badgeFallback: "ALG", group: "J", strength: 75 },
  { id: "austria", name: "Austria", flagCode: "AT", badgeFallback: "AUT", group: "J", strength: 76 },
  { id: "jordan", name: "Jordan", flagCode: "JO", badgeFallback: "JOR", group: "J", strength: 60 },
  { id: "portugal", name: "Portugal", flagCode: "PT", badgeFallback: "POR", group: "K", strength: 89 },
  { id: "colombia", name: "Colombia", flagCode: "CO", badgeFallback: "COL", group: "K", strength: 82 },
  { id: "uzbekistan", name: "Uzbekistan", flagCode: "UZ", badgeFallback: "UZB", group: "K", strength: 66 },
  { id: "dr-congo", name: "DR Congo", flagCode: "CD", badgeFallback: "COD", group: "K", strength: 68 },
  { id: "england", name: "England", flagEmoji: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", badgeFallback: "ENG", group: "L", strength: 90 },
  { id: "croatia", name: "Croatia", flagCode: "HR", badgeFallback: "CRO", group: "L", strength: 81 },
  { id: "ghana", name: "Ghana", flagCode: "GH", badgeFallback: "GHA", group: "L", strength: 70 },
  { id: "panama", name: "Panama", flagCode: "PA", badgeFallback: "PAN", group: "L", strength: 59 }
];

// Manual fixture editor:
// - Results are the source of truth for standings.
// - At the current stage, every team should have exactly 2 played fixtures and
//   exactly 1 scheduled fixture below.
// - To correct a next opponent, edit the one played:false fixture for that team.
// - If a result is not confirmed, keep the fixture scheduled with played:false
//   and no score.
export const fixtures: Fixture[] = [
  { id: "a-mex-rsa", group: "A", homeTeamId: "mexico", awayTeamId: "south-africa", kickoff: "2026-06-20T18:00:00Z", played: true, homeScore: 2, awayScore: 0 },
  { id: "a-kor-cze", group: "A", homeTeamId: "south-korea", awayTeamId: "czechia", kickoff: "2026-06-20T21:00:00Z", played: true, homeScore: 1, awayScore: 0 },
  { id: "a-mex-kor", group: "A", homeTeamId: "mexico", awayTeamId: "south-korea", kickoff: "2026-06-23T18:00:00Z", played: true, homeScore: 2, awayScore: 2 },
  { id: "a-rsa-cze", group: "A", homeTeamId: "south-africa", awayTeamId: "czechia", kickoff: "2026-06-23T21:00:00Z", played: true, homeScore: 2, awayScore: 0 },
  { id: "a-cze-mex", group: "A", homeTeamId: "czechia", awayTeamId: "mexico", kickoff: "2026-06-24T20:00:00Z", played: false },
  { id: "a-rsa-kor", group: "A", homeTeamId: "south-africa", awayTeamId: "south-korea", kickoff: "2026-06-24T20:00:00Z", played: false },
  { id: "b-can-qat", group: "B", homeTeamId: "canada", awayTeamId: "qatar", kickoff: "2026-06-20T18:00:00Z", played: true, homeScore: 2, awayScore: 0 },
  { id: "b-sui-bih", group: "B", homeTeamId: "switzerland", awayTeamId: "bosnia", kickoff: "2026-06-20T21:00:00Z", played: true, homeScore: 1, awayScore: 0 },
  { id: "b-can-bih", group: "B", homeTeamId: "canada", awayTeamId: "bosnia", kickoff: "2026-06-23T18:00:00Z", played: true, homeScore: 1, awayScore: 1 },
  { id: "b-sui-qat", group: "B", homeTeamId: "switzerland", awayTeamId: "qatar", kickoff: "2026-06-23T21:00:00Z", played: true, homeScore: 2, awayScore: 1 },
  { id: "b-sui-can", group: "B", homeTeamId: "switzerland", awayTeamId: "canada", kickoff: "2026-06-24T20:00:00Z", played: false },
  { id: "b-bih-qat", group: "B", homeTeamId: "bosnia", awayTeamId: "qatar", kickoff: "2026-06-24T20:00:00Z", played: false },
  { id: "c-bra-hai", group: "C", homeTeamId: "brazil", awayTeamId: "haiti", kickoff: "2026-06-20T18:00:00Z", played: true, homeScore: 3, awayScore: 0 },
  { id: "c-mar-sco", group: "C", homeTeamId: "morocco", awayTeamId: "scotland", kickoff: "2026-06-20T21:00:00Z", played: true, homeScore: 2, awayScore: 0 },
  { id: "c-bra-mar", group: "C", homeTeamId: "brazil", awayTeamId: "morocco", kickoff: "2026-06-23T18:00:00Z", played: true, homeScore: 3, awayScore: 1 },
  { id: "c-sco-hai", group: "C", homeTeamId: "scotland", awayTeamId: "haiti", kickoff: "2026-06-23T21:00:00Z", played: true, homeScore: 2, awayScore: 0 },
  { id: "c-sco-bra", group: "C", homeTeamId: "scotland", awayTeamId: "brazil", kickoff: "2026-06-24T20:00:00Z", played: false },
  { id: "c-mar-hai", group: "C", homeTeamId: "morocco", awayTeamId: "haiti", kickoff: "2026-06-24T20:00:00Z", played: false },
  { id: "d-usa-aus", group: "D", homeTeamId: "united-states", awayTeamId: "australia", kickoff: "2026-06-20T18:00:00Z", played: true, homeScore: 3, awayScore: 0 },
  { id: "d-par-tur", group: "D", homeTeamId: "paraguay", awayTeamId: "turkey", kickoff: "2026-06-20T21:00:00Z", played: true, homeScore: 1, awayScore: 0 },
  { id: "d-usa-par", group: "D", homeTeamId: "united-states", awayTeamId: "paraguay", kickoff: "2026-06-23T18:00:00Z", played: true, homeScore: 2, awayScore: 2 },
  { id: "d-aus-tur", group: "D", homeTeamId: "australia", awayTeamId: "turkey", kickoff: "2026-06-23T21:00:00Z", played: true, homeScore: 2, awayScore: 1 },
  { id: "d-tur-usa", group: "D", homeTeamId: "turkey", awayTeamId: "united-states", kickoff: "2026-06-25T20:00:00Z", played: false },
  { id: "d-par-aus", group: "D", homeTeamId: "paraguay", awayTeamId: "australia", kickoff: "2026-06-25T20:00:00Z", played: false },
  { id: "e-ger-civ", group: "E", homeTeamId: "germany", awayTeamId: "ivory-coast", kickoff: "2026-06-20T18:00:00Z", played: true, homeScore: 4, awayScore: 0 },
  { id: "e-ecu-cuw", group: "E", homeTeamId: "ecuador", awayTeamId: "curacao", kickoff: "2026-06-20T21:00:00Z", played: true, homeScore: 2, awayScore: 1 },
  { id: "e-ger-cuw", group: "E", homeTeamId: "germany", awayTeamId: "curacao", kickoff: "2026-06-23T18:00:00Z", played: true, homeScore: 3, awayScore: 1 },
  { id: "e-ecu-civ", group: "E", homeTeamId: "ecuador", awayTeamId: "ivory-coast", kickoff: "2026-06-23T21:00:00Z", played: true, homeScore: 2, awayScore: 0 },
  { id: "e-ecu-ger", group: "E", homeTeamId: "ecuador", awayTeamId: "germany", kickoff: "2026-06-25T20:00:00Z", played: false },
  { id: "e-cuw-civ", group: "E", homeTeamId: "curacao", awayTeamId: "ivory-coast", kickoff: "2026-06-25T20:00:00Z", played: false },
  { id: "f-ned-jpn", group: "F", homeTeamId: "netherlands", awayTeamId: "japan", kickoff: "2026-06-20T18:00:00Z", played: true, homeScore: 2, awayScore: 0 },
  { id: "f-swe-tun", group: "F", homeTeamId: "sweden", awayTeamId: "tunisia", kickoff: "2026-06-20T21:00:00Z", played: true, homeScore: 1, awayScore: 1 },
  { id: "f-ned-swe", group: "F", homeTeamId: "netherlands", awayTeamId: "sweden", kickoff: "2026-06-23T18:00:00Z", played: true, homeScore: 1, awayScore: 1 },
  { id: "f-jpn-tun", group: "F", homeTeamId: "japan", awayTeamId: "tunisia", kickoff: "2026-06-23T21:00:00Z", played: true, homeScore: 2, awayScore: 0 },
  { id: "f-tun-ned", group: "F", homeTeamId: "tunisia", awayTeamId: "netherlands", kickoff: "2026-06-25T20:00:00Z", played: false },
  { id: "f-jpn-swe", group: "F", homeTeamId: "japan", awayTeamId: "sweden", kickoff: "2026-06-25T20:00:00Z", played: false },
  { id: "g-bel-egy", group: "G", homeTeamId: "belgium", awayTeamId: "egypt", kickoff: "2026-06-20T18:00:00Z", played: true, homeScore: 2, awayScore: 0 },
  { id: "g-ira-nzl", group: "G", homeTeamId: "iran", awayTeamId: "new-zealand", kickoff: "2026-06-20T21:00:00Z", played: true, homeScore: 2, awayScore: 1 },
  { id: "g-bel-ira", group: "G", homeTeamId: "belgium", awayTeamId: "iran", kickoff: "2026-06-23T18:00:00Z", played: true, homeScore: 1, awayScore: 1 },
  { id: "g-egy-nzl", group: "G", homeTeamId: "egypt", awayTeamId: "new-zealand", kickoff: "2026-06-23T21:00:00Z", played: true, homeScore: 1, awayScore: 0 },
  { id: "g-nzl-bel", group: "G", homeTeamId: "new-zealand", awayTeamId: "belgium", kickoff: "2026-06-26T20:00:00Z", played: false },
  { id: "g-egy-irn", group: "G", homeTeamId: "egypt", awayTeamId: "iran", kickoff: "2026-06-26T20:00:00Z", played: false },
  { id: "h-esp-ksa", group: "H", homeTeamId: "spain", awayTeamId: "saudi-arabia", kickoff: "2026-06-20T18:00:00Z", played: true, homeScore: 2, awayScore: 0 },
  { id: "h-uru-cpv", group: "H", homeTeamId: "uruguay", awayTeamId: "cabo-verde", kickoff: "2026-06-20T21:00:00Z", played: true, homeScore: 1, awayScore: 1 },
  { id: "h-esp-cpv", group: "H", homeTeamId: "spain", awayTeamId: "cabo-verde", kickoff: "2026-06-23T18:00:00Z", played: true, homeScore: 3, awayScore: 1 },
  { id: "h-uru-ksa", group: "H", homeTeamId: "uruguay", awayTeamId: "saudi-arabia", kickoff: "2026-06-23T21:00:00Z", played: true, homeScore: 2, awayScore: 0 },
  { id: "h-uru-esp", group: "H", homeTeamId: "uruguay", awayTeamId: "spain", kickoff: "2026-06-26T20:00:00Z", played: false },
  { id: "h-cpv-ksa", group: "H", homeTeamId: "cabo-verde", awayTeamId: "saudi-arabia", kickoff: "2026-06-26T20:00:00Z", played: false },
  { id: "i-fra-sen", group: "I", homeTeamId: "france", awayTeamId: "senegal", kickoff: "2026-06-20T18:00:00Z", played: true, homeScore: 3, awayScore: 0 },
  { id: "i-nor-irq", group: "I", homeTeamId: "norway", awayTeamId: "iraq", kickoff: "2026-06-20T21:00:00Z", played: true, homeScore: 1, awayScore: 1 },
  { id: "i-fra-irq", group: "I", homeTeamId: "france", awayTeamId: "iraq", kickoff: "2026-06-23T18:00:00Z", played: true, homeScore: 3, awayScore: 1 },
  { id: "i-sen-nor", group: "I", homeTeamId: "senegal", awayTeamId: "norway", kickoff: "2026-06-23T21:00:00Z", played: true, homeScore: 2, awayScore: 0 },
  { id: "i-nor-fra", group: "I", homeTeamId: "norway", awayTeamId: "france", kickoff: "2026-06-26T20:00:00Z", played: false },
  { id: "i-sen-irq", group: "I", homeTeamId: "senegal", awayTeamId: "iraq", kickoff: "2026-06-26T20:00:00Z", played: false },
  { id: "j-arg-alg", group: "J", homeTeamId: "argentina", awayTeamId: "algeria", kickoff: "2026-06-20T18:00:00Z", played: true, homeScore: 3, awayScore: 0 },
  { id: "j-aut-jor", group: "J", homeTeamId: "austria", awayTeamId: "jordan", kickoff: "2026-06-20T21:00:00Z", played: true, homeScore: 2, awayScore: 2 },
  { id: "j-arg-aut", group: "J", homeTeamId: "argentina", awayTeamId: "austria", kickoff: "2026-06-23T18:00:00Z", played: true, homeScore: 3, awayScore: 1 },
  { id: "j-alg-jor", group: "J", homeTeamId: "algeria", awayTeamId: "jordan", kickoff: "2026-06-23T21:00:00Z", played: true, homeScore: 2, awayScore: 0 },
  { id: "j-jor-arg", group: "J", homeTeamId: "jordan", awayTeamId: "argentina", kickoff: "2026-06-27T20:00:00Z", played: false },
  { id: "j-alg-aut", group: "J", homeTeamId: "algeria", awayTeamId: "austria", kickoff: "2026-06-27T20:00:00Z", played: false },
  { id: "k-por-uzb", group: "K", homeTeamId: "portugal", awayTeamId: "uzbekistan", kickoff: "2026-06-20T18:00:00Z", played: true, homeScore: 3, awayScore: 1 },
  { id: "k-col-cod", group: "K", homeTeamId: "colombia", awayTeamId: "dr-congo", kickoff: "2026-06-20T21:00:00Z", played: true, homeScore: 2, awayScore: 2 },
  { id: "k-por-cod", group: "K", homeTeamId: "portugal", awayTeamId: "dr-congo", kickoff: "2026-06-23T18:00:00Z", played: true, homeScore: 1, awayScore: 1 },
  { id: "k-col-uzb", group: "K", homeTeamId: "colombia", awayTeamId: "uzbekistan", kickoff: "2026-06-23T21:00:00Z", played: true, homeScore: 2, awayScore: 1 },
  { id: "k-col-por", group: "K", homeTeamId: "colombia", awayTeamId: "portugal", kickoff: "2026-06-27T20:00:00Z", played: false },
  { id: "k-cod-uzb", group: "K", homeTeamId: "dr-congo", awayTeamId: "uzbekistan", kickoff: "2026-06-27T20:00:00Z", played: false },
  { id: "l-eng-cro", group: "L", homeTeamId: "england", awayTeamId: "croatia", kickoff: "2026-06-20T18:00:00Z", played: true, homeScore: 4, awayScore: 2 },
  { id: "l-pan-gha", group: "L", homeTeamId: "panama", awayTeamId: "ghana", kickoff: "2026-06-20T21:00:00Z", played: true, homeScore: 1, awayScore: 1 },
  { id: "l-eng-gha", group: "L", homeTeamId: "england", awayTeamId: "ghana", kickoff: "2026-06-23T18:00:00Z", played: true, homeScore: 0, awayScore: 0 },
  { id: "l-cro-pan", group: "L", homeTeamId: "croatia", awayTeamId: "panama", kickoff: "2026-06-23T21:00:00Z", played: true, homeScore: 2, awayScore: 1 },
  { id: "l-pan-eng", group: "L", homeTeamId: "panama", awayTeamId: "england", kickoff: "2026-06-27T20:00:00Z", played: false },
  { id: "l-cro-gha", group: "L", homeTeamId: "croatia", awayTeamId: "ghana", kickoff: "2026-06-27T20:00:00Z", played: false }
];

export const bracketSlots: BracketSlot[] = [
  { match: 73, left: "2A", right: "2B" },
  { match: 74, left: "1E", right: "3A/B/C/D/F" },
  { match: 75, left: "1F", right: "2C" },
  { match: 76, left: "1C", right: "2F" },
  { match: 77, left: "1I", right: "3C/D/F/G/H" },
  { match: 78, left: "2E", right: "2I" },
  { match: 79, left: "1A", right: "3C/E/F/H/I" },
  { match: 80, left: "1L", right: "3E/H/I/J/K" },
  { match: 81, left: "1D", right: "3B/E/F/I/J" },
  { match: 82, left: "1G", right: "3A/E/H/I/J" },
  { match: 83, left: "2K", right: "2L" },
  { match: 84, left: "1H", right: "2J" },
  { match: 85, left: "1B", right: "3E/F/G/I/J" },
  { match: 86, left: "1J", right: "2H" },
  { match: 87, left: "1K", right: "3D/E/I/J/L" },
  { match: 88, left: "2D", right: "2G" }
];
