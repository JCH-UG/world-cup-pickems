# World Cup Pickems Proxy List

A Next.js draft-board app for ranking World Cup teams that are still alive for the knockout stage.

## Local development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Netlify deployment

This repo is ready for a simple Netlify/GitHub deployment.

- Build command: `npm run build`
- Publish directory: `.next`
- Node version: `22`

Modern Next.js apps are handled by Netlify's OpenNext adapter automatically, so this app does not pin `@netlify/plugin-nextjs`.

## Data source

The app syncs through `lib/worldCupDataSource.ts` and the server route `app/api/world-cup-data/route.ts`.

Primary source: API-Football by API-SPORTS.

- It provides teams, fixtures, scores, and standings through API endpoints documented at https://www.api-football.com/documentation-v3.
- It requires a server-side API key.
- Set `API_FOOTBALL_KEY` in Netlify environment variables.
- Optional overrides: `API_FOOTBALL_LEAGUE_ID` and `API_FOOTBALL_SEASON`.
- If the API is unavailable or not configured, the app safely falls back to the manual JSON data in `data/worldCup2026.ts`.

Copy `.env.example` to `.env.local` for local development and fill in your API key.

## Updating data manually

Fallback tournament data lives in `data/worldCup2026.ts`.

- Update `lastUpdated` whenever you change results or ratings.
- Update `lastResultsUpdated` whenever you add confirmed fixture scores.
- Keep `EXPECTED_COMPLETED_GROUP_MATCHES_PER_TEAM` set to the current group-stage progress. It is `2` right now and should become `3` once all group matches are complete.
- Update `teams` for team names, group assignments, flag fallback codes, and manual `strength` ratings.
- Use `statusOverride` on a team only for confirmed qualification facts that are not safely derivable from fixtures yet. Supported fields are `confirmedQualified`, `confirmedGroupWinner`, `confirmedGroupPosition`, and `eliminated`.
- Update `fixtures` after each result. Fixtures/results are the source of truth for standings.
- For a completed fixture, set `played: true`, `homeScore`, and `awayScore`.
- Do not hand-edit points, goal difference, goals scored, played, wins, draws, or losses. The app calculates those from completed fixtures.
- Leave future fixtures as `played: false` without scores.
- Update `bracketSlots` only if the official Round of 32 slot mapping changes.

The app currently uses manual sample data only. The `strength` field is a temporary pickems helper rating and can later be replaced by odds, FIFA ranking, Elo, or another power-rating source.

The app also surfaces admin/dev data warnings if a scheduled fixture has a score, a completed fixture is missing a score, a completed fixture is dated after `lastResultsUpdated`, a fixture references an unknown team, a fixture duplicates another fixture, or a team appears in the wrong group fixture.

## Quality checks

```bash
npm run typecheck
npm run build
```
