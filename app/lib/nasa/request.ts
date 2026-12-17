import "server-only";

export const NASA_API_KEY = process.env.NASA_API_KEY || "DEMO_KEY";

/** Every upstream call goes through here: one timeout, one cache policy. */
export async function getJson<T>(
  url: string,
  { revalidate, timeoutMs = 10_000 }: { revalidate: number; timeoutMs?: number },
): Promise<T> {
  const response = await fetch(url, {
    next: { revalidate },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) {
    // Name the host only: api.nasa.gov URLs carry the API key.
    throw new Error(`${new URL(url).host} returned HTTP ${response.status}`);
  }
  return (await response.json()) as T;
}

/** Resolve to null on failure so one broken feed never takes a page down. */
export async function settle<T>(label: string, promise: Promise<T>): Promise<T | null> {
  try {
    return await promise;
  } catch (error) {
    console.error(`[${label}]`, error instanceof Error ? error.message : error);
    return null;
  }
}

export function toNumber(value: unknown): number | null {
  if (value == null || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function isoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function shiftDate(value: string, days: number) {
  const date = new Date(`${value}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return isoDate(date);
}
