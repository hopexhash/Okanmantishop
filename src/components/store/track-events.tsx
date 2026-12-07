"use client";

import { useEffect, useRef } from "react";
import { track, type TrackParams } from "@/lib/track";

/**
 * Fires one analytics event when mounted (and again only when `dedupeKey` changes).
 * Rendered by server components that cannot call `track()` themselves.
 */
export function TrackEvent({ event, params, dedupeKey }: { event: string; params: TrackParams; dedupeKey?: string }) {
  const key = dedupeKey ?? JSON.stringify(params);
  const last = useRef<string | null>(null);
  useEffect(() => {
    if (last.current === key) return;
    last.current = key;
    track(event, params);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event, key]);
  return null;
}
