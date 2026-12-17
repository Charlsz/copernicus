"use client";

import type { CSSProperties } from "react";
import { formatDate, formatDistance, formatNumber, formatRough } from "../lib/format";
import type { Approach } from "../lib/types";
import { LoadMore } from "./LoadMore";
import { usePages } from "./usePages";

/** The ruler runs from Earth to 20 times the Moon's distance, just past JPL's cutoff. */
const RULER_MAX = 20;

const approachKey = (item: Approach) => `${item.id}-${item.time}`;

function dotSize(metres: number | null) {
  return metres == null ? 6 : Math.min(22, Math.max(5, Math.sqrt(metres) * 1.1));
}

function sizeLabel({ diameterMinM: min, diameterMaxM: max }: Approach) {
  if (min == null || max == null) return "Size unknown";
  if (max >= 1000) {
    return min === max
      ? `${formatRough(max / 1000)} km wide`
      : `${formatRough(min / 1000)} to ${formatRough(max / 1000)} km wide`;
  }
  return min === max
    ? `${formatRough(max)} m wide`
    : `${formatRough(min)} to ${formatRough(max)} m wide`;
}

/** Each row is a ruler: Earth on the left, the asteroid where it really passes. */
export function ApproachRuler({ items }: { items: Approach[] }) {
  return (
    <div className="approaches">
      <div aria-hidden="true" className="approach-scale">
        <div>
          <span style={{ left: "0%" }}>Earth</span>
          <span style={{ left: `${100 / RULER_MAX}%` }}>Moon</span>
          <span style={{ left: "50%" }}>10× Moon</span>
          <span style={{ left: "100%" }}>20×</span>
        </div>
      </div>
      <ol>
        {items.map((item) => {
          const inside = item.lunarDistances < 1;
          return (
            <li data-inside={inside || undefined} key={approachKey(item)}>
              <div className="approach-name">
                <a href={item.url}>{item.name.replace(/^\((.*)\)$/, "$1")}</a>
                <time dateTime={item.time}>
                  {formatDate(item.time, "day")}, {formatDate(item.time, "time")} UTC
                </time>
              </div>
              <div
                aria-hidden="true"
                className="approach-track"
                style={
                  {
                    "--at": `${Math.min(100, (item.lunarDistances / RULER_MAX) * 100)}%`,
                    "--size": `${dotSize(item.diameterMaxM)}px`,
                  } as CSSProperties
                }
              >
                <span />
              </div>
              <div className="approach-distance">
                <strong>{formatDistance(item.distanceKm)}</strong>
                <span>
                  {inside
                    ? "Closer than the Moon"
                    : `${formatNumber(item.lunarDistances, 1)}× the Moon's distance`}
                </span>
              </div>
              <div className="approach-body">
                <span>{sizeLabel(item)}</span>
                <span>
                  {item.velocityKms == null
                    ? "Speed unknown"
                    : `${formatNumber(item.velocityKms, 1)} km/s`}
                </span>
                {item.hazardous ? <em>Potentially hazardous</em> : null}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function PastApproaches({ cursor }: { cursor: string }) {
  const { items, hasMore, status, loadMore } = usePages<Approach>(
    { items: [], nextCursor: cursor },
    "/api/near-earth",
    approachKey,
  );
  return (
    <>
      {items.length > 0 ? <ApproachRuler items={items} /> : null}
      <LoadMore
        hasMore={hasMore}
        label={items.length > 0 ? "Show two more weeks" : "Show the past two weeks"}
        onLoad={loadMore}
        status={status}
      />
    </>
  );
}
