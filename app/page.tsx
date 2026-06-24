"use client";

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useEffect, useMemo, useState } from "react";
import {
  getBoardRows,
  getDataWarnings,
  getFixtureAuditRows,
  getThirdPlaceTable,
  type TeamBoardRow
} from "@/lib/qualification";
import { getTeamFlag, hasFlagEmoji } from "@/lib/teamFlags";
import { getFallbackWorldCupData, type WorldCupData } from "@/lib/worldCupDataSource";

type Filter = "all" | "qualified" | "alive" | "at-risk" | "eliminated";
type RankingSource = "local" | "share";

const STORAGE_KEY = "world-cup-pickems-ranking-v2";
const SHARE_PARAM = "order";
const filters: { label: string; value: Filter }[] = [
  { label: "All", value: "all" },
  { label: "Confirmed Qualified", value: "qualified" },
  { label: "Can Qualify", value: "alive" },
  { label: "At Risk", value: "at-risk" },
  { label: "Eliminated", value: "eliminated" }
];

function SortableTeamRow({
  row,
  rank,
  readOnly
}: {
  row: TeamBoardRow;
  rank: number;
  readOnly: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: row.id,
    disabled: readOnly
  });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition
  };

  return (
    <TeamRow
      row={row}
      rank={rank}
      readOnly={readOnly}
      setNodeRef={setNodeRef}
      style={style}
      isDragging={isDragging}
      dragAttributes={attributes}
      dragListeners={listeners}
    />
  );
}

function StaticTeamRow({ row, rank, readOnly }: { row: TeamBoardRow; rank: number; readOnly: boolean }) {
  return <TeamRow row={row} rank={rank} readOnly={readOnly} />;
}

function TeamRow({
  row,
  rank,
  readOnly,
  setNodeRef,
  style,
  isDragging = false,
  dragAttributes,
  dragListeners
}: {
  row: TeamBoardRow;
  rank: number;
  readOnly: boolean;
  setNodeRef?: (node: HTMLElement | null) => void;
  style?: React.CSSProperties;
  isDragging?: boolean;
  dragAttributes?: React.HTMLAttributes<HTMLButtonElement>;
  dragListeners?: React.HTMLAttributes<HTMLButtonElement>;
}) {
  return (
    <article ref={setNodeRef} style={style} className={`team-row ${isDragging ? "dragging" : ""}`}>
      <button
        className="drag-handle"
        aria-label={readOnly ? `${row.name} ranking locked` : `Drag ${row.name}`}
        disabled={readOnly}
        {...dragAttributes}
        {...dragListeners}
      >
        <span></span>
        <span></span>
        <span></span>
      </button>
      <div className="rank">{rank}</div>
      <div className="identity">
        <span className={`badge ${hasFlagEmoji(row) || row.logoUrl ? "flag" : "fallback"}`} aria-label={row.badgeFallback}>
          {row.logoUrl ? <img src={row.logoUrl} alt="" /> : getTeamFlag(row)}
        </span>
        <div>
          <h2>{row.name}</h2>
          <p>
            Group {row.group} | {ordinal(row.groupPosition)}
          </p>
        </div>
      </div>
      <div className="strength" aria-label={`${row.strength} strength rating`}>
        <strong>{row.strength}</strong>
        <span>Strength</span>
      </div>
      <div className="status-stack">
        <div className={`status ${row.status}`}>{row.statusLabel}</div>
        <div className="stats" aria-label={`${row.points} points, ${row.goalDifference} goal difference`}>
          <span>P{row.played}</span>
          <span>{row.wins}-{row.draws}-{row.losses}</span>
          <span>{row.points} pts</span>
          <span>GD {formatSigned(row.goalDifference)}</span>
          <span>GF {row.goalsFor}</span>
        </div>
      </div>
      <div className="opponents">
        <div>
          <strong>{row.nextOpponent ? "Next" : "Round of 32"}</strong>
          <span>{row.nextOpponent ?? row.roundOf32Opponent ?? row.projectedOpponent}</span>
        </div>
        {!row.roundOf32Opponent && (
          <div>
            <strong>Projection</strong>
            <span>{row.projectedOpponent}</span>
          </div>
        )}
      </div>
    </article>
  );
}

function ordinal(value: number) {
  if (value === 1) return "1st";
  if (value === 2) return "2nd";
  if (value === 3) return "3rd";
  return `${value}th`;
}

function formatSigned(value: number) {
  return value > 0 ? `+${value}` : `${value}`;
}

function mergeStoredOrder(rows: TeamBoardRow[], storedIds: string[]) {
  const rowById = new Map(rows.map((row) => [row.id, row]));
  const storedRows = storedIds.flatMap((id) => {
    const row = rowById.get(id);
    return row ? [row] : [];
  });
  const newRows = rows.filter((row) => !storedIds.includes(row.id));
  return [...storedRows, ...newRows];
}

function parseRankingParam(value: string | null) {
  if (!value) return [];
  return value
    .split(/[.,]/)
    .map((id) => id.trim())
    .filter(Boolean);
}

function toExportRows(rows: TeamBoardRow[]) {
  return rows.map((row, index) => ({
    rank: index + 1,
    flag: getTeamFlag(row),
    team: row.name,
    group: row.group,
    status: row.statusLabel,
    points: row.points,
    wins: row.wins,
    draws: row.draws,
    losses: row.losses,
    goalDifference: row.goalDifference,
    goalsScored: row.goalsFor,
    opponent: row.roundOf32Opponent ?? row.projectedOpponent,
    strength: row.strength
  }));
}

function toCsv(rows: ReturnType<typeof toExportRows>) {
  const headers = [
    "rank",
    "flag",
    "team",
    "group",
    "status",
    "points",
    "wins",
    "draws",
    "losses",
    "goalDifference",
    "goalsScored",
    "opponent",
    "strength"
  ];
  const escape = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`;
  return [headers.join(","), ...rows.map((row) => headers.map((header) => escape(row[header as keyof typeof row])).join(","))].join("\n");
}

async function copyText(text: string) {
  if (navigator.clipboard) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "true");
  textarea.style.position = "fixed";
  textarea.style.left = "-9999px";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  document.body.removeChild(textarea);
}

function downloadFile(filename: string, contents: string, type: string) {
  const blob = new Blob([contents], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function Home() {
  const [boardData, setBoardData] = useState<WorldCupData>(() => getFallbackWorldCupData());
  const defaultRows = useMemo(() => getBoardRows(boardData), [boardData]);
  const thirdPlaceRows = useMemo(() => getThirdPlaceTable(boardData), [boardData]);
  const fixtureAuditRows = useMemo(() => getFixtureAuditRows(boardData), [boardData]);
  const dataWarnings = useMemo(() => getDataWarnings(boardData), [boardData]);
  const [rankedRows, setRankedRows] = useState<TeamBoardRow[]>(defaultRows);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [storageReady, setStorageReady] = useState(false);
  const [rankingSource, setRankingSource] = useState<RankingSource>("local");
  const [shareUrl, setShareUrl] = useState("");
  const [notice, setNotice] = useState("");
  const [dndReady, setDndReady] = useState(false);
  const [devToolsEnabled, setDevToolsEnabled] = useState(false);

  const readOnly = rankingSource === "share";
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => {
    setDndReady(true);
    setDevToolsEnabled(new URLSearchParams(window.location.search).get("dev") === "1");
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function syncData() {
      try {
        const response = await fetch("/api/world-cup-data");
        if (!response.ok) throw new Error(`Data sync failed with ${response.status}`);
        const data = (await response.json()) as WorldCupData;
        if (cancelled) return;
        setBoardData(data);
        setRankedRows((rows) => mergeStoredOrder(getBoardRows(data), rows.map((row) => row.id)));
      } catch {
        if (!cancelled) setBoardData(getFallbackWorldCupData("Client data sync failed; using manual fallback."));
      }
    }

    syncData();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sharedIds = parseRankingParam(params.get(SHARE_PARAM));

    if (sharedIds.length > 0) {
      setRankedRows(mergeStoredOrder(defaultRows, sharedIds));
      setRankingSource("share");
      setShareUrl(window.location.href);
      setStorageReady(true);
      return;
    }

    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const ids = JSON.parse(stored) as string[];
        setRankedRows(mergeStoredOrder(defaultRows, ids));
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    }

    setRankingSource("local");
    setStorageReady(true);
  }, [defaultRows]);

  useEffect(() => {
    if (!storageReady || rankingSource !== "local") return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(rankedRows.map((row) => row.id)));
  }, [rankedRows, rankingSource, storageReady]);

  const visibleRows = rankedRows.filter((row) => {
    const matchesFilter =
      filter === "all" ||
      row.status === filter ||
      (filter === "qualified" && (row.status === "qualified" || row.status === "group-winner"));
    const matchesSearch = row.name.toLowerCase().includes(query.trim().toLowerCase());
    return matchesFilter && matchesSearch;
  });

  function buildShareUrl() {
    const url = new URL(window.location.href);
    url.searchParams.set(SHARE_PARAM, rankedRows.map((row) => row.id).join("."));
    return url.toString();
  }

  function handleDragEnd(event: DragEndEvent) {
    if (readOnly) return;

    const { active, over } = event;
    if (!over || active.id === over.id) return;

    setRankedRows((rows) => {
      const oldIndex = rows.findIndex((row) => row.id === active.id);
      const newIndex = rows.findIndex((row) => row.id === over.id);
      return arrayMove(rows, oldIndex, newIndex);
    });
  }

  function resetRanking() {
    if (readOnly) return;
    setRankedRows(defaultRows);
    window.localStorage.removeItem(STORAGE_KEY);
    setNotice("Ranking reset to strength defaults.");
  }

  function createShareBoard() {
    const nextShareUrl = buildShareUrl();
    setShareUrl(nextShareUrl);
    setNotice("Share link created.");
  }

  async function copyShareLink() {
    const nextShareUrl = shareUrl || buildShareUrl();
    setShareUrl(nextShareUrl);
    await copyText(nextShareUrl);
    setNotice("Share link copied.");
  }

  async function copyRankings() {
    const exportRows = toExportRows(rankedRows);
    await copyText(JSON.stringify(exportRows, null, 2));
    setNotice("Rankings copied.");
  }

  function exportCsv() {
    downloadFile("world-cup-pickems-rankings.csv", toCsv(toExportRows(rankedRows)), "text/csv;charset=utf-8");
    setNotice("CSV exported.");
  }

  function exportJson() {
    downloadFile(
      "world-cup-pickems-rankings.json",
      JSON.stringify(toExportRows(rankedRows), null, 2),
      "application/json;charset=utf-8"
    );
    setNotice("JSON exported.");
  }

  function makeMyOwnCopy() {
    const ids = rankedRows.map((row) => row.id);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    setRankingSource("local");
    setNotice("Shared board saved as your editable copy.");

    const url = new URL(window.location.href);
    url.searchParams.delete(SHARE_PARAM);
    window.history.replaceState(null, "", url.toString());
  }

  return (
    <main className="page-shell">
      <section className="intro">
        <div>
          <p className="eyebrow">World Cup 2026 proxy list</p>
          <h1>Knockout pickems draft board</h1>
          <p className="subhead">
            Rank every team still able to reach the Round of 32. Shared links open read-only until copied into a local
            board.
          </p>
        </div>
        <div className="updated">
          <span>Last updated</span>
          <strong>
            {new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" }).format(
              new Date(boardData.lastUpdated)
            )}
          </strong>
          <em>{boardData.sourceName}</em>
        </div>
      </section>

      {readOnly && (
        <section className="share-banner" aria-label="Read-only shared board">
          <div>
            <strong>Read-only shared board</strong>
            <span>Make your own copy to drag teams and save a separate ranking on this device.</span>
          </div>
          <button onClick={makeMyOwnCopy} type="button">
            Make my own copy
          </button>
        </section>
      )}

      <section className="controls" aria-label="Board controls">
        <div className="search-wrap">
          <label htmlFor="search">Search teams</label>
          <input id="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Type a team name" />
        </div>
        <div className="filter-tabs" role="tablist" aria-label="Status filters">
          {filters.map((item) => (
            <button
              key={item.value}
              className={filter === item.value ? "active" : ""}
              onClick={() => setFilter(item.value)}
              type="button"
            >
              {item.label}
            </button>
          ))}
        </div>
        <button className="reset-button" onClick={resetRanking} disabled={readOnly} type="button">
          Reset ranking
        </button>
      </section>

      <section className="actions" aria-label="Share and export actions">
        <button onClick={createShareBoard} type="button">
          Share Board
        </button>
        <button onClick={copyShareLink} type="button">
          Copy Share Link
        </button>
        <button onClick={copyRankings} type="button">
          Copy Rankings
        </button>
        <button onClick={exportCsv} type="button">
          Export CSV
        </button>
        <button onClick={exportJson} type="button">
          Export JSON
        </button>
      </section>

      {(notice || shareUrl) && (
        <section className="share-output" aria-live="polite">
          {notice && <span>{notice}</span>}
          {shareUrl && <code>{shareUrl}</code>}
        </section>
      )}

      <section className="board-summary" aria-label="Board summary">
        <div>
          <strong>{rankedRows.filter((row) => row.status === "qualified" || row.status === "group-winner").length}</strong>
          <span>confirmed</span>
        </div>
        <div>
          <strong>{rankedRows.filter((row) => row.status === "alive").length}</strong>
          <span>can qualify</span>
        </div>
        <div>
          <strong>{rankedRows.filter((row) => row.status === "at-risk").length}</strong>
          <span>at risk</span>
        </div>
        <div>
          <strong>{rankedRows.filter((row) => row.status === "eliminated").length}</strong>
          <span>eliminated</span>
        </div>
      </section>

      {dndReady ? (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={rankedRows.map((row) => row.id)} strategy={verticalListSortingStrategy}>
            <section className={`team-list ${readOnly ? "read-only" : ""}`} aria-label="Ranked teams">
              {visibleRows.map((row) => {
                const rank = rankedRows.findIndex((rankedRow) => rankedRow.id === row.id) + 1;
                return <SortableTeamRow key={row.id} row={row} rank={rank} readOnly={readOnly} />;
              })}
            </section>
          </SortableContext>
        </DndContext>
      ) : (
        <section className={`team-list ${readOnly ? "read-only" : ""}`} aria-label="Ranked teams">
          {visibleRows.map((row) => {
            const rank = rankedRows.findIndex((rankedRow) => rankedRow.id === row.id) + 1;
            return <StaticTeamRow key={row.id} row={row} rank={rank} readOnly={readOnly} />;
          })}
        </section>
      )}

      <section className="third-place-table" aria-label="Live third-place table">
        <div className="section-heading">
          <strong>Live third-place table</strong>
          <span>Top 8 qualify</span>
        </div>
        <div className="third-place-grid" role="table">
          {thirdPlaceRows.map((row) => (
            <div key={row.teamId} className={row.currentlyQualifies ? "safe" : ""} role="row">
              <span>#{row.rank}</span>
              <strong>
                <span className={`inline-flag ${row.teamFlagIsEmoji ? "emoji" : "fallback"}`}>{row.teamFlag}</span>
                {row.teamName}
              </strong>
              <span>Group {row.group}</span>
              <span>{row.points} pts</span>
              <span>GD {formatSigned(row.goalDifference)}</span>
              <span>GF {row.goalsFor}</span>
            </div>
          ))}
        </div>
      </section>

      {devToolsEnabled && (
        <section className="developer-tools" aria-label="Developer tools">
          <div className="section-heading">
            <strong>Developer tools</strong>
            <span>{fixtureAuditRows.filter((row) => row.validationStatus === "Warning").length} fixture warnings</span>
          </div>

          <section className="source-note" aria-label="Data source">
            <span>Data source</span>
            <strong>{boardData.sourceName}</strong>
            <em>
              Last results update:{" "}
              {new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" }).format(
                new Date(boardData.lastResultsUpdated)
              )}
            </em>
            {boardData.providerMessage && <em>{boardData.providerMessage}</em>}
          </section>

          {dataWarnings.length > 0 && (
            <section className="data-warnings" aria-label="Data warnings">
              <strong>Data warnings</strong>
              {dataWarnings.map((warning) => (
                <span key={`${warning.fixtureId}-${warning.message}`}>
                  {warning.fixtureId}: {warning.message}
                </span>
              ))}
            </section>
          )}

          <section className="fixture-audit" aria-label="Fixture Audit">
            <div className="section-heading">
              <strong>Fixture Audit</strong>
              <span>{fixtureAuditRows.filter((row) => row.validationStatus === "Warning").length} warnings</span>
            </div>
            <div className="fixture-audit-grid" role="table">
              <div className="fixture-audit-header" role="row">
                <span>Team</span>
                <span>Played</span>
                <span>Completed opponents</span>
                <span>Next fixture</span>
                <span>Status</span>
              </div>
              {fixtureAuditRows.map((row) => (
                <div key={row.teamId} className={row.validationStatus === "OK" ? "ok" : "warning"} role="row">
                  <span>
                    <strong>
                      <span className={`inline-flag ${row.teamFlagIsEmoji ? "emoji" : "fallback"}`}>{row.teamFlag}</span>
                      {row.teamName}
                    </strong>
                    <em>Group {row.group}</em>
                  </span>
                  <span>{row.playedMatches}</span>
                  <span>{row.completedOpponents.join(", ") || "None"}</span>
                  <span>
                    {row.nextOpponent ?? "None"}
                    {row.nextFixtureKickoff && (
                      <em>
                        {new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" }).format(
                          new Date(row.nextFixtureKickoff)
                        )}
                      </em>
                    )}
                  </span>
                  <span>{row.validationStatus === "OK" ? "OK" : row.warnings.join("; ")}</span>
                </div>
              ))}
            </div>
          </section>
        </section>
      )}
    </main>
  );
}
