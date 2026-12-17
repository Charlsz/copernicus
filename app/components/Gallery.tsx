"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { formatDate } from "../lib/format";
import type { Batch, Photo } from "../lib/types";
import { LoadMore } from "./LoadMore";
import { usePages } from "./usePages";

const photoKey = (photo: Photo) => photo.id;

type Viewing = { photos: Photo[]; index: number };

function clampRatio(photo: Photo) {
  return Math.min(2.4, Math.max(0.66, photo.width / photo.height));
}

/** NASA often uploads a dozen frames of one event; show them as a single stack. */
function stack(photos: Photo[], grouped: boolean) {
  if (!grouped) return photos.map((photo) => [photo]);
  const stacks = new Map<string, Photo[]>();
  for (const photo of photos) {
    const key = `${photo.title}|${photo.date}`;
    const existing = stacks.get(key);
    if (existing) existing.push(photo);
    else stacks.set(key, [photo]);
  }
  return [...stacks.values()];
}

export function PhotoGrid({
  photos,
  grouped = false,
  eager = 0,
  onOpen,
}: {
  photos: Photo[];
  grouped?: boolean;
  /** How many photos are on screen at first paint and should not wait for scrolling. */
  eager?: number;
  onOpen: (viewing: Viewing) => void;
}) {
  const stacks = useMemo(() => stack(photos, grouped), [photos, grouped]);
  return (
    <ul className="photo-grid">
      {stacks.map((group, index) => {
        const [photo] = group;
        return (
          <li key={photo.id} style={{ "--ratio": clampRatio(photo) } as CSSProperties}>
            <button
              onClick={() =>
                onOpen(grouped ? { photos: group, index: 0 } : { photos, index })
              }
              type="button"
            >
              <span className="photo-frame">
                <Image
                  alt=""
                  height={photo.height}
                  loading={index < eager ? "eager" : "lazy"}
                  sizes="(max-width: 48rem) 60vw, 24rem"
                  src={photo.thumbUrl}
                  unoptimized={!photo.oversized}
                  width={photo.width}
                />
                {group.length > 1 ? <span className="photo-count">{group.length} photos</span> : null}
              </span>
              <span className="photo-title">{photo.title}</span>
            </button>
            <p className="facts">
              {photo.date ? <time dateTime={photo.date}>{formatDate(photo.date)}</time> : null}
              {photo.detail ? <span>{photo.detail}</span> : null}
            </p>
          </li>
        );
      })}
    </ul>
  );
}

export function Lightbox({
  viewing,
  onChange,
}: {
  viewing: Viewing | null;
  onChange: (viewing: Viewing | null) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (viewing && !dialog?.open) dialog?.showModal();
    if (!viewing && dialog?.open) dialog.close();
  }, [viewing]);

  const photo = viewing?.photos[viewing.index];
  function step(delta: number) {
    if (!viewing) return;
    const index = viewing.index + delta;
    if (index >= 0 && index < viewing.photos.length) onChange({ ...viewing, index });
  }

  return (
    <dialog
      aria-labelledby="lightbox-title"
      className="lightbox"
      onClick={(event) => {
        if (event.target === event.currentTarget) onChange(null);
      }}
      onClose={() => onChange(null)}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") step(-1);
        if (event.key === "ArrowRight") step(1);
      }}
      ref={dialogRef}
    >
      {viewing && photo ? (
        <div className="lightbox-layout">
          <div className="lightbox-stage">
            {/* Already the right size, and swapping a plain img keeps stepping instant. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt={photo.title} key={photo.id} src={photo.largeUrl} />
          </div>
          <div className="lightbox-copy">
            <div className="lightbox-controls">
              {viewing.photos.length > 1 ? (
                <>
                  <button aria-label="Previous photo" className="icon-button" disabled={viewing.index === 0} onClick={() => step(-1)} type="button">
                    <ChevronLeft aria-hidden="true" />
                  </button>
                  <button aria-label="Next photo" className="icon-button" disabled={viewing.index === viewing.photos.length - 1} onClick={() => step(1)} type="button">
                    <ChevronRight aria-hidden="true" />
                  </button>
                  <span>{viewing.index + 1} of {viewing.photos.length}</span>
                </>
              ) : null}
              <button aria-label="Close" className="icon-button lightbox-close" onClick={() => onChange(null)} type="button">
                <X aria-hidden="true" />
              </button>
            </div>
            <h2 id="lightbox-title">{photo.title}</h2>
            <p className="facts">
              {photo.date ? <time dateTime={photo.date}>{formatDate(photo.date, "long")}</time> : null}
              {photo.detail ? <span>{photo.detail}</span> : null}
            </p>
            {photo.description ? <p className="lightbox-description">{photo.description}</p> : null}
            <a href={photo.sourceUrl} rel="noreferrer" target="_blank">View original at NASA</a>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}

/** A grid that opens in place, for a fixed set of photos. */
export function PhotoStrip({ photos, grouped }: { photos: Photo[]; grouped?: boolean }) {
  const [viewing, setViewing] = useState<Viewing | null>(null);
  return (
    <>
      <PhotoGrid grouped={grouped} onOpen={setViewing} photos={photos} />
      <Lightbox onChange={setViewing} viewing={viewing} />
    </>
  );
}

/** A grid that keeps loading from `endpoint`, on scroll when `endless`, else by button. */
export function PagedGallery({
  initial,
  endpoint,
  grouped,
  endless = false,
  eager = 0,
  emptyMessage = "No photos found.",
  moreLabel = "Show older photos",
}: {
  initial: Batch<Photo>;
  endpoint: string;
  grouped?: boolean;
  endless?: boolean;
  eager?: number;
  emptyMessage?: string;
  moreLabel?: string;
}) {
  const { items, hasMore, status, loadMore } = usePages(initial, endpoint, photoKey);
  const [viewing, setViewing] = useState<Viewing | null>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!endless || !sentinel || !hasMore || status !== "idle") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void loadMore();
      },
      { rootMargin: "800px 0px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [endless, hasMore, loadMore, status]);

  return (
    <>
      <PhotoGrid eager={eager} grouped={grouped} onOpen={setViewing} photos={items} />
      <div ref={sentinelRef}>
        {items.length === 0 && !hasMore ? (
          <p className="load-more-row">{emptyMessage}</p>
        ) : endless && status !== "failed" && hasMore ? (
          <p className="load-more-row" role="status">Loading photos…</p>
        ) : (
          <LoadMore hasMore={hasMore} label={moreLabel} onLoad={loadMore} status={status} />
        )}
      </div>
      <Lightbox onChange={setViewing} viewing={viewing} />
    </>
  );
}
