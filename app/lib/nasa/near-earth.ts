import "server-only";
import type { Approach, Batch, Fireball } from "../types";
import { getJson, isoDate, NASA_API_KEY, settle, shiftDate, toNumber } from "./request";

const KM_PER_AU = 149_597_870.7;
const KM_PER_LUNAR_DISTANCE = 384_400;
/** JPL's own "close approach" cutoff, about 19.5 lunar distances. */
const MAX_DISTANCE_AU = 0.05;
const PAST_WINDOW_DAYS = 14;
export const UPCOMING_DAYS = 30;

type JplTable = { fields?: string[]; data?: Array<Array<string | null>> };

function toRows({ fields = [], data = [] }: JplTable) {
  return data.map((row) =>
    Object.fromEntries(fields.map((field, index) => [field, row[index]])),
  );
}

/** "2026-Dec-17 17:53" to ISO. */
function parseApproachTime(value: string) {
  return new Date(`${value.replace(/^(\d+)-(\w+)-(\d+)/, "$3 $2 $1")} UTC`).toISOString();
}

/**
 * JPL rarely has a measured size, so use the standard conversion from absolute
 * magnitude with albedos of 0.25 and 0.05, the same range NeoWs publishes.
 */
function diameterMetres(magnitude: number | null, albedo: number) {
  return magnitude == null
    ? null
    : (1_329_000 / Math.sqrt(albedo)) * 10 ** (-magnitude / 5);
}

/** The hazard flag only exists in NeoWs, which allows seven days per request. */
async function getHazardFlags(start: string) {
  type Feed = {
    near_earth_objects?: Record<
      string,
      Array<{ name: string; is_potentially_hazardous_asteroid: boolean }>
    >;
  };
  const feed = await getJson<Feed>(
    `https://api.nasa.gov/neo/rest/v1/feed?start_date=${start}&end_date=${shiftDate(start, 7)}&api_key=${encodeURIComponent(NASA_API_KEY)}`,
    { revalidate: 21_600 },
  );
  return new Map(
    Object.values(feed.near_earth_objects ?? {})
      .flat()
      .map((object) => [object.name.trim(), object.is_potentially_hazardous_asteroid]),
  );
}

/** Approaches from the start of `start` up to, not including, `end`. */
async function getApproaches(start: string, end: string): Promise<Approach[]> {
  const params = new URLSearchParams({
    "date-min": start,
    "date-max": end,
    "dist-max": String(MAX_DISTANCE_AU),
    sort: "date",
    diameter: "true",
    fullname: "true",
  });
  const table = await getJson<JplTable>(
    `https://ssd-api.jpl.nasa.gov/cad.api?${params}`,
    { revalidate: 3_600 },
  );

  return toRows(table).flatMap((row) => {
    const distanceAu = toNumber(row.dist);
    if (!row.des || !row.cd || distanceAu == null) return [];
    const magnitude = toNumber(row.h);
    const measuredKm = toNumber(row.diameter);
    const distanceKm = distanceAu * KM_PER_AU;
    return [
      {
        id: row.des,
        name: (row.fullname ?? row.des).trim(),
        time: parseApproachTime(row.cd),
        distanceKm,
        lunarDistances: distanceKm / KM_PER_LUNAR_DISTANCE,
        velocityKms: toNumber(row.v_rel),
        diameterMinM: measuredKm ? measuredKm * 1000 : diameterMetres(magnitude, 0.25),
        diameterMaxM: measuredKm ? measuredKm * 1000 : diameterMetres(magnitude, 0.05),
        hazardous: null,
        url: `https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=${encodeURIComponent(row.des)}`,
      },
    ];
  });
}

export async function getUpcomingApproaches(): Promise<Batch<Approach>> {
  const today = isoDate(new Date());
  const [approaches, flags] = await Promise.all([
    getApproaches(today, shiftDate(today, UPCOMING_DAYS)),
    settle("NeoWs", getHazardFlags(today)),
  ]);
  return {
    items: approaches.map((item) => ({
      ...item,
      hazardous: flags?.get(item.name) ?? null,
    })),
    nextCursor: shiftDate(today, -1),
  };
}

/** Cursor is the last day of the window; each batch walks two weeks back. */
export async function getPastApproaches(cursor: string): Promise<Batch<Approach>> {
  const start = shiftDate(cursor, 1 - PAST_WINDOW_DAYS);
  const items = await getApproaches(start, shiftDate(cursor, 1));
  return {
    items: items.reverse(),
    nextCursor: start > "1950-01-01" ? shiftDate(start, -1) : null,
  };
}

export async function getFireballs(limit = 6): Promise<Fireball[]> {
  const table = await getJson<JplTable>(
    `https://ssd-api.jpl.nasa.gov/fireball.api?limit=${limit}`,
    { revalidate: 21_600 },
  );
  const signed = (value: string | null, direction: string | null) => {
    const parsed = toNumber(value);
    if (parsed == null) return null;
    return direction === "S" || direction === "W" ? -parsed : parsed;
  };
  return toRows(table).flatMap((row) =>
    row.date
      ? [
          {
            time: `${row.date.replace(" ", "T")}Z`,
            energyKt: toNumber(row["impact-e"]),
            latitude: signed(row.lat, row["lat-dir"]),
            longitude: signed(row.lon, row["lon-dir"]),
            altitudeKm: toNumber(row.alt),
          },
        ]
      : [],
  );
}
