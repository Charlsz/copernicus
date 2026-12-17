import Link from "next/link";
import { ApodMedia } from "../components/ApodMedia";
import { ApproachRuler } from "../components/Approaches";
import { EarthViewer } from "../components/EarthViewer";
import { EventSummary } from "../components/Events";
import { PhotoStrip } from "../components/Gallery";
import { PageHeader } from "../components/PageHeader";
import { PlanetLineup } from "../components/Planets";
import { RoverFeature } from "../components/RoverFeature";
import { Section, Unavailable } from "../components/Section";
import { formatDate } from "../lib/format";
import { getApod } from "../lib/nasa/apod";
import { getEarthFrames, getNaturalEvents } from "../lib/nasa/earth";
import { getPlanets } from "../lib/nasa/exoplanets";
import { getRecentImages } from "../lib/nasa/images";
import { getRoverHighlight } from "../lib/nasa/mars";
import { getUpcomingApproaches } from "../lib/nasa/near-earth";
import { settle } from "../lib/nasa/request";

export const revalidate = 300;

const LATEST_STACKS = 8;

export default async function Home() {
  const [apod, frames, events, approaches, perseverance, curiosity, planets, images] =
    await Promise.all([
      getApod(),
      settle("EPIC", getEarthFrames()),
      settle("EONET", getNaturalEvents()),
      settle("Close approaches", getUpcomingApproaches()),
      settle("Perseverance", getRoverHighlight("perseverance")),
      settle("Curiosity", getRoverHighlight("curiosity")),
      settle("Exoplanets", getPlanets()),
      settle("Images", getRecentImages()),
    ]);

  const passing = approaches?.items.filter(({ time }) => new Date(time) > new Date()).slice(0, 6);
  const measured = planets?.items.filter((planet) => planet.radiusEarth != null).slice(0, 6);
  const titles = [...new Set(images?.items.map((image) => image.title))].slice(0, LATEST_STACKS);
  const latestImages = images?.items.filter((image) => titles.includes(image.title));

  return (
    <>
      <PageHeader title="What's new today" />

      {apod ? (
        <article className="lead" data-portrait={(apod.image && apod.image.height > apod.image.width) || undefined}>
          <div className="lead-media">
            {apod.videoUrl ? (
              <ApodMedia apod={apod} sizes="(max-width: 64rem) 100vw, 46rem" />
            ) : (
              <Link aria-label={apod.title} href="/apod">
                <ApodMedia apod={apod} sizes="(max-width: 64rem) 100vw, 46rem" />
              </Link>
            )}
          </div>
          <div className="lead-copy">
            <p>Astronomy picture of the day, {formatDate(apod.date, "long")}</p>
            <h2>
              <Link href="/apod">{apod.title}</Link>
            </h2>
            <p className="lead-text">{apod.explanation}</p>
            <p className="lead-credit">
              <Link href="/apod">Read the full explanation</Link>
              {apod.credit ? <span>Credit: {apod.credit}</span> : null}
            </p>
          </div>
        </article>
      ) : (
        <Unavailable>
          NASA&apos;s picture of the day isn&apos;t responding. This page checks again every few
          minutes.
        </Unavailable>
      )}

      <section className="earth-band">
        <div className="earth-band-copy">
          <h2>
            <Link href="/earth">Earth, from a million miles away</Link>
          </h2>
          <p>
            The EPIC camera sits between us and the Sun, so it always sees the daylight side.
          </p>
          {events?.length ? (
            <>
              <h3>Active natural events</h3>
              <EventSummary events={events} />
            </>
          ) : null}
        </div>
        {frames?.length ? (
          <EarthViewer frames={frames} />
        ) : (
          <Unavailable>The Earth camera isn&apos;t responding right now.</Unavailable>
        )}
      </section>

      <Section
        href="/near-earth"
        note="The next asteroids to come within 20 times the Moon's distance, drawn to scale. Bigger dots are bigger rocks."
        title="Passing by next"
      >
        {passing?.length ? (
          <ApproachRuler items={passing} />
        ) : (
          <Unavailable>JPL&apos;s close-approach list isn&apos;t responding right now.</Unavailable>
        )}
      </Section>

      <Section
        href="/mars"
        note="Raw frames from the two rovers, as they arrive on Earth."
        title="On Mars"
      >
        <div className="rover-pair">
          <RoverFeature photo={perseverance} rover="perseverance" />
          <RoverFeature photo={curiosity} rover="curiosity" />
        </div>
      </Section>

      <Section
        href="/exoplanets"
        note="The latest worlds added to NASA's Exoplanet Archive whose size has been measured, drawn to one scale."
        title="New planets"
      >
        {measured?.length ? (
          <PlanetLineup planets={measured} />
        ) : (
          <Unavailable>The Exoplanet Archive isn&apos;t responding right now.</Unavailable>
        )}
      </Section>

      <Section
        href="/image-library"
        note="Just added to NASA's public photo library."
        title="Latest photographs"
      >
        {latestImages?.length ? (
          <PhotoStrip grouped photos={latestImages} />
        ) : (
          <Unavailable>The image library isn&apos;t responding right now.</Unavailable>
        )}
      </Section>
    </>
  );
}
