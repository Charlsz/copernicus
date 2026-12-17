"use client";

import { useEffect, useState } from "react";
import type { Batch, Photo } from "../lib/types";
import { Lightbox, PagedGallery } from "./Gallery";

export function ImageLibrary({ initial }: { initial: Batch<Photo> }) {
  const [query, setQuery] = useState("");
  const [linked, setLinked] = useState<Photo | null>(null);

  // Open the photo named in ?item= so shared links keep working on a static page.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("item");
    if (!id) return;
    const controller = new AbortController();
    fetch(`/api/images?item=${encodeURIComponent(id)}`, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((photo: Photo | null) => setLinked(photo))
      .catch(() => {});
    return () => controller.abort();
  }, []);

  return (
    <>
      <form
        className="search"
        onSubmit={(event) => {
          event.preventDefault();
          setQuery(String(new FormData(event.currentTarget).get("q") ?? "").trim());
        }}
        role="search"
      >
        <input
          aria-label="Search NASA images"
          enterKeyHint="search"
          maxLength={100}
          name="q"
          onChange={(event) => {
            if (!event.target.value) setQuery("");
          }}
          placeholder="Search for Saturn, Apollo 11, aurora"
          type="search"
        />
        <button className="button" type="submit">Search</button>
      </form>
      {query ? (
        <PagedGallery
          emptyMessage={`NASA has no images matching “${query}”. Try a broader word.`}
          endless
          endpoint={`/api/images?q=${encodeURIComponent(query)}`}
          grouped
          initial={{ items: [], nextCursor: "1" }}
          key={query}
        />
      ) : (
        <PagedGallery eager={6} endless endpoint="/api/images" grouped initial={initial} />
      )}
      <Lightbox
        onChange={(viewing) => {
          if (!viewing) setLinked(null);
        }}
        viewing={linked ? { photos: [linked], index: 0 } : null}
      />
    </>
  );
}
