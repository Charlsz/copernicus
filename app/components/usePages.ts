"use client";

import { useCallback, useRef, useState } from "react";
import type { Batch } from "../lib/types";

/** Append further batches from an API route that takes `cursor`. */
export function usePages<T>(initial: Batch<T>, endpoint: string, keyOf: (item: T) => string) {
  const [items, setItems] = useState(initial.items);
  const [cursor, setCursor] = useState(initial.nextCursor);
  const [status, setStatus] = useState<"idle" | "loading" | "failed">("idle");
  const loading = useRef(false);

  const loadMore = useCallback(async () => {
    if (!cursor || loading.current) return;
    loading.current = true;
    setStatus("loading");
    try {
      const separator = endpoint.includes("?") ? "&" : "?";
      const response = await fetch(`${endpoint}${separator}cursor=${encodeURIComponent(cursor)}`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const batch = (await response.json()) as Batch<T>;
      setItems((current) => {
        const known = new Set(current.map(keyOf));
        return [...current, ...batch.items.filter((item) => !known.has(keyOf(item)))];
      });
      setCursor(batch.nextCursor);
      setStatus("idle");
    } catch {
      setStatus("failed");
    } finally {
      loading.current = false;
    }
  }, [cursor, endpoint, keyOf]);

  return { items, hasMore: cursor !== null, status, loadMore };
}
