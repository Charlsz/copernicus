import { ChevronLeft, ChevronRight, Download } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ApodCalendar } from "../../components/ApodCalendar";
import { ApodMedia } from "../../components/ApodMedia";
import { FlairButton } from "../../components/FlairButton";
import { PageHeader } from "../../components/PageHeader";
import { Unavailable } from "../../components/Section";
import { formatDate } from "../../lib/format";
import { APOD_FIRST_DATE, getApod, isApodDate, latestApodDate } from "../../lib/nasa/apod";
import { shiftDate } from "../../lib/nasa/request";

export const metadata: Metadata = { title: "Picture of the day" };

export default async function ApodPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string | string[] }>;
}) {
  const { date } = await searchParams;
  const requested = typeof date === "string" && isApodDate(date) ? date : undefined;
  const apod = await getApod(requested);
  const today = latestApodDate();
  const shown = apod?.date ?? requested ?? today;
  const previous = shiftDate(shown, -1);
  const next = shiftDate(shown, 1);

  return (
    <>
      <PageHeader title="Astronomy picture of the day" />
      <nav aria-label="Other days" className="day-nav">
        {previous >= APOD_FIRST_DATE ? (
          <Link aria-label={`Previous day, ${formatDate(previous)}`} className="icon-button" href={`/apod?date=${previous}`}>
            <ChevronLeft aria-hidden="true" />
          </Link>
        ) : null}
        {/* Without a date this is the newest entry, so there is no next day yet. */}
        {requested && next <= today ? (
          <Link aria-label={`Next day, ${formatDate(next)}`} className="icon-button" href={`/apod?date=${next}`}>
            <ChevronRight aria-hidden="true" />
          </Link>
        ) : null}
        <time dateTime={shown}>{formatDate(shown, "long")}</time>
        <ApodCalendar key={shown} selected={shown} today={today} />
        {apod?.downloadUrl ? (
          <FlairButton href={`/api/apod-download?date=${apod.date}`} label={`Download ${apod.title}`}>
            <Download aria-hidden="true" />
          </FlairButton>
        ) : null}
      </nav>
      {apod ? (
        <article className="apod-detail">
          <div className="apod-detail-media">
            <ApodMedia apod={apod} sizes="(max-width: 48rem) 100vw, 76rem" />
          </div>
          <div className="apod-detail-copy">
            <h2>{apod.title}</h2>
            <div>
              <p>{apod.explanation}</p>
              <p className="lead-credit">
                {apod.credit ? <span>Credit: {apod.credit}</span> : null}
                <a href={apod.pageUrl}>View at NASA</a>
              </p>
            </div>
          </div>
        </article>
      ) : (
        <Unavailable>
          There is no picture available for this day yet. Choose another date above.
        </Unavailable>
      )}
    </>
  );
}
