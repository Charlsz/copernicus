import type { Metadata } from "next";
import { PageHeader } from "../../components/PageHeader";
import { PlanetArchive } from "../../components/Planets";
import { Unavailable } from "../../components/Section";
import { getPlanets } from "../../lib/nasa/exoplanets";
import { settle } from "../../lib/nasa/request";

export const revalidate = 600;
export const metadata: Metadata = { title: "Exoplanets" };

export default async function ExoplanetsPage() {
  const planets = await settle("Exoplanets", getPlanets());
  return (
    <>
      <PageHeader title="Exoplanets">
        Planets around other stars, newest listing first. Discs share one scale: the small ring
        inside each is Earth.
      </PageHeader>
      {planets?.items.length ? (
        <PlanetArchive initial={planets} />
      ) : (
        <Unavailable>The Exoplanet Archive isn&apos;t responding. Check back in a few minutes.</Unavailable>
      )}
    </>
  );
}
