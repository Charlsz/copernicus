const dates = {
  long: new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" }),
  medium: new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" }),
  day: new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" }),
  time: new Intl.DateTimeFormat("en", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "UTC",
  }),
};

/**
 * NASA timestamps are UTC. Formatting them in UTC everywhere keeps dates right
 * and identical on the server and in the browser.
 */
export function formatDate(value: string, style: keyof typeof dates = "medium") {
  const date = new Date(value.length === 10 ? `${value}T12:00:00Z` : value);
  return Number.isNaN(date.getTime()) ? value : dates[style].format(date);
}

export function formatNumber(value: number, digits = 0) {
  return new Intl.NumberFormat("en", { maximumFractionDigits: digits }).format(value);
}

/** Two significant figures: 17.3 to "17", 384 to "380". */
export function formatRough(value: number) {
  return new Intl.NumberFormat("en", { maximumSignificantDigits: 2 }).format(value);
}

export function formatDistance(km: number) {
  return km >= 1_000_000
    ? `${formatNumber(km / 1_000_000, 1)} million km`
    : `${formatNumber(Math.round(km / 1000) * 1000)} km`;
}

export function formatCoordinates(latitude: number, longitude: number) {
  const part = (value: number, positive: string, negative: string) =>
    `${Math.abs(value).toFixed(0)}° ${value < 0 ? negative : positive}`;
  return `${part(latitude, "N", "S")}, ${part(longitude, "E", "W")}`;
}
