/**
 * Okan Mantı mascot: illustrated pose set (transparent WebP, all on the same 457 × 457 frame,
 * feet on the bottom edge, so poses swap without shifting).
 */
import type { Frame } from "./actions";

export const FRAMES: Record<Frame, string> = {
  wave: "/mascot/okan-wave.webp", // open hand raised: neutral / greeting (both eyes open)
  wave2: "/mascot/okan-wave2.webp", // waving hand
  ok: "/mascot/okan-ok.webp", // wink + OK hand: the "pinch"
  pack: "/mascot/okan-pack.webp", // holding the real Kayseri pack, thumbs up
  sleep: "/mascot/okan-sleep.webp", // sleeping
};

/** Fraction of the frame height where the feet stand (used to place him on edges). */
export const SEAT_LINE = 0.985;

/** Pack images by product slug (used for product context; the held pack is part of the illustration). */
export const PACKS: Record<string, string> = {
  "kayseri-mantisi": "/mascot/pack-kayseri-mantisi.webp",
  "patatesli-hingel": "/mascot/pack-patatesli-hingel.webp",
};
export const DEFAULT_PACK = PACKS["kayseri-mantisi"];
