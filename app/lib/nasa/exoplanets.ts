import "server-only";
import type { Batch, Planet } from "../types";
import { getJson, isoDate } from "./request";

const PAGE_SIZE = 24;
const FIRST_MONTH = "1995-01";
const LIGHT_YEARS_PER_PARSEC = 3.26156;
const COLUMNS =
  "pl_name,hostname,releasedate,discoverymethod,disc_refname,pl_rade,pl_bmasse,pl_eqt,sy_dist,pl_orbper";

type PlanetRow = {
  pl_name: string;
  hostname: string | null;
  releasedate: string | null;
  discoverymethod: string | null;
  disc_refname: string | null;
  pl_rade: number | null;
  pl_bmasse: number | null;
  pl_eqt: number | null;
  sy_dist: number | null;
  pl_orbper: number | null;
};

const ENTITIES: Record<string, string> = {
  amp: "&", ntilde: "ñ", Ntilde: "Ñ", eacute: "é", uuml: "ü", ouml: "ö", auml: "ä",
};

function decode(value: string) {
  return value.replace(/&(\w+);/g, (match, name: string) => ENTITIES[name] ?? match);
}

/** disc_refname arrives as an HTML anchor; keep only a safe http(s) link. */
function parseReference(value: string | null) {
  const url = decode(value?.match(/href=["']?([^\s"'>]+)/i)?.[1] ?? "");
  const label = decode(value?.match(/>([^<]+)<\/a>/i)?.[1] ?? "").trim();
  return {
    paperUrl: /^https?:\/\//i.test(url) ? url : null,
    paperLabel: label || null,
  };
}

function shiftMonth(month: string, delta: number) {
  const [year, number] = month.split("-").map(Number);
  return isoDate(new Date(Date.UTC(year, number - 1 + delta, 1))).slice(0, 7);
}

async function getMonth(month: string): Promise<Planet[]> {
  const query = `SELECT ${COLUMNS} FROM ps WHERE default_flag=1 AND releasedate>='${month}-01' AND releasedate<'${shiftMonth(month, 1)}-01' ORDER BY releasedate DESC, pl_name ASC`;
  const isCurrent = month >= isoDate(new Date()).slice(0, 7);
  const rows = await getJson<PlanetRow[]>(
    `https://exoplanetarchive.ipac.caltech.edu/TAP/sync?query=${encodeURIComponent(query)}&format=json`,
    { revalidate: isCurrent ? 3_600 : 86_400, timeoutMs: 15_000 },
  );
  return rows.map((row) => ({
    name: row.pl_name,
    host: row.hostname ?? "an unnamed star",
    listed: row.releasedate?.slice(0, 10) ?? null,
    method: row.discoverymethod,
    ...parseReference(row.disc_refname),
    radiusEarth: row.pl_rade,
    massEarth: row.pl_bmasse,
    temperatureK: row.pl_eqt,
    lightYears: row.sy_dist == null ? null : row.sy_dist * LIGHT_YEARS_PER_PARSEC,
    periodDays: row.pl_orbper,
  }));
}

/** Newest additions first. Cursor is "YYYY-MM:offset". */
export async function getPlanets(cursor?: string): Promise<Batch<Planet>> {
  const [rawMonth, rawOffset] = (cursor ?? "").split(":");
  let month = /^\d{4}-(0[1-9]|1[0-2])$/.test(rawMonth)
    ? rawMonth
    : isoDate(new Date()).slice(0, 7);
  let offset = Math.max(0, Math.trunc(Number(rawOffset)) || 0);
  const items: Planet[] = [];

  while (month >= FIRST_MONTH && items.length < PAGE_SIZE) {
    const rows = await getMonth(month);
    const page = rows.slice(offset, offset + PAGE_SIZE - items.length);
    items.push(...page);
    offset += page.length;
    if (offset < rows.length) return { items, nextCursor: `${month}:${offset}` };
    month = shiftMonth(month, -1);
    offset = 0;
  }
  return { items, nextCursor: month >= FIRST_MONTH ? `${month}:0` : null };
}
