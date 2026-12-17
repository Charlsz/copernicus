"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { formatDate, formatNumber, formatRough } from "../lib/format";
import type { Batch, Planet } from "../lib/types";
import { LoadMore } from "./LoadMore";
import { usePages } from "./usePages";

const planetKey = (planet: Planet) => planet.name;

export function planetAnchor(name: string) {
  return `planet-${name.replace(/[^\w]+/g, "-")}`;
}

/** Every disc on a page shares one scale, so sizes can be compared by eye. */
function Disc({ radius }: { radius: number | null }) {
  return radius == null ? (
    <span aria-hidden="true" className="disc disc-unknown">?</span>
  ) : (
    <span aria-hidden="true" className="disc" style={{ "--radius-earth": radius } as CSSProperties} />
  );
}

function sizeLabel(radius: number | null) {
  return radius == null ? "Size not measured" : `${formatNumber(radius, radius < 10 ? 1 : 0)}× Earth's width`;
}

export function PlanetLineup({ planets }: { planets: Planet[] }) {
  return (
    <ul className="planet-lineup">
      <li>
        <div className="lineup-item">
          <Disc radius={1} />
          <strong>Earth</strong>
          <span>For comparison</span>
        </div>
      </li>
      {planets.map((planet) => (
        <li key={planet.name}>
          <Link className="lineup-item" href={`/exoplanets#${planetAnchor(planet.name)}`}>
            <Disc radius={planet.radiusEarth} />
            <strong>{planet.name}</strong>
            <span>{sizeLabel(planet.radiusEarth)}</span>
            {planet.lightYears != null ? (
              <span>{formatRough(planet.lightYears)} light-years away</span>
            ) : null}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function factsFor(planet: Planet): Array<[string, string]> {
  const facts: Array<[string, string | null]> = [
    ["Width", planet.radiusEarth == null ? null : `${formatNumber(planet.radiusEarth, 2)}× Earth`],
    ["Mass", planet.massEarth == null ? null : `${formatRough(planet.massEarth)}× Earth`],
    [
      "Temperature",
      planet.temperatureK == null ? null : `${formatNumber(planet.temperatureK - 273.15)} °C`,
    ],
    [
      "Year",
      planet.periodDays == null
        ? null
        : planet.periodDays > 1000
          ? `${formatNumber(planet.periodDays / 365.25, 1)} Earth years`
          : `${formatNumber(planet.periodDays, 1)} days`,
    ],
    ["Distance", planet.lightYears == null ? null : `${formatRough(planet.lightYears)} light-years`],
    ["Found by", planet.method],
  ];
  return facts.filter((fact): fact is [string, string] => fact[1] != null);
}

export function PlanetArchive({ initial }: { initial: Batch<Planet> }) {
  const { items, hasMore, status, loadMore } = usePages(initial, "/api/exoplanets", planetKey);
  return (
    <>
      <ul className="planet-archive">
        {items.map((planet) => (
          <li id={planetAnchor(planet.name)} key={planet.name}>
            <div className="planet-disc-cell">
              <Disc radius={planet.radiusEarth} />
            </div>
            <div className="planet-title">
              <h2>{planet.name}</h2>
              <p>Orbits {planet.host}</p>
              {planet.listed ? <p>Listed {formatDate(planet.listed)}</p> : null}
              {planet.paperUrl ? (
                <a href={planet.paperUrl}>{planet.paperLabel ?? "Discovery paper"}</a>
              ) : null}
            </div>
            <dl>
              {factsFor(planet).map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
      <LoadMore hasMore={hasMore} label="Show older planets" onLoad={loadMore} status={status} />
    </>
  );
}
