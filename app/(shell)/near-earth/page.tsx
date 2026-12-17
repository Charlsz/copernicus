import type { Metadata } from "next";
import { ApproachRuler, PastApproaches } from "../../components/Approaches";
import { PageHeader } from "../../components/PageHeader";
import { Section, Unavailable } from "../../components/Section";
import { formatCoordinates, formatDate, formatNumber } from "../../lib/format";
import { getFireballs, getUpcomingApproaches, UPCOMING_DAYS } from "../../lib/nasa/near-earth";
import { isoDate, settle, shiftDate } from "../../lib/nasa/request";

export const revalidate = 600;
export const metadata: Metadata = { title: "Near Earth" };

export default async function NearEarthPage() {
  const [approaches, fireballs] = await Promise.all([
    settle("Close approaches", getUpcomingApproaches()),
    settle("Fireballs", getFireballs()),
  ]);
  return (
    <>
      <PageHeader title="Near Earth">
        Asteroids passing within 20 times the Moon&apos;s distance. Dots are placed to scale, and
        bigger dots are bigger rocks.
      </PageHeader>
      <Section
        note="“Potentially hazardous” describes an object's size and orbit. It does not mean an impact is expected."
        title={`The next ${UPCOMING_DAYS} days`}
      >
        {approaches?.items.length ? (
          <ApproachRuler items={approaches.items} />
        ) : (
          <Unavailable>JPL&apos;s close-approach list isn&apos;t responding. Check back in a few minutes.</Unavailable>
        )}
      </Section>
      <Section title="Already passed">
        <PastApproaches cursor={approaches?.nextCursor ?? shiftDate(isoDate(new Date()), -1)} />
      </Section>
      {fireballs?.length ? (
        <Section
          note="Small asteroids that burned up in the atmosphere, detected by US government sensors."
          title="Recent fireballs"
        >
          <ul className="fireballs">
            {fireballs.map((fireball) => (
              <li key={fireball.time}>
                <strong>
                  {fireball.energyKt == null ? "Energy unknown" : `${formatNumber(fireball.energyKt, 2)} kilotons`}
                </strong>
                <time dateTime={fireball.time}>{formatDate(fireball.time)}</time>
                <span>
                  {fireball.latitude == null || fireball.longitude == null
                    ? "Location not reported"
                    : formatCoordinates(fireball.latitude, fireball.longitude)}
                </span>
                <span>
                  {fireball.altitudeKm == null ? "Altitude not reported" : `${formatNumber(fireball.altitudeKm)} km up`}
                </span>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}
    </>
  );
}
