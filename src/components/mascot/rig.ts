/**
 * Okan Mantı mascot rig: geometry of the layered artwork.
 *
 * The parts in /public/mascot are cut from the original packaging illustration on a shared
 * 566 × 566 canvas (2× the source artwork), so they recompose pixel-perfectly. Every box and pivot
 * below is expressed in those canvas units and converted to percentages, so the rig scales to any size.
 */
export const CANVAS = 566;

type Box = { x: number; y: number; w: number; h: number };
type Part = Box & { src: string; pivot?: [number, number] };

export const PARTS = {
  legL: { src: "/mascot/legL.webp", x: 150, y: 392, w: 140, h: 167, pivot: [280, 404] },
  legR: { src: "/mascot/legR.webp", x: 358, y: 419, w: 95, h: 147, pivot: [412, 424] },
  body: { src: "/mascot/body.webp", x: 80, y: 0, w: 477, h: 459 },
  armR: { src: "/mascot/armR.webp", x: 359, y: 215, w: 200, h: 185, pivot: [516, 300] },
  armL: { src: "/mascot/armL.webp", x: 3, y: 283, w: 171, h: 212, pivot: [168, 296] },
  eyeL: { src: "/mascot/eyeL.webp", x: 248, y: 126, w: 61, h: 82 },
  eyeR: { src: "/mascot/eyeR.webp", x: 297, y: 119, w: 74, h: 100 },
} satisfies Record<string, Part>;

/** Point between thumb and index finger of the OK ("pinching") hand, where packs are held. */
export const PINCH: [number, number] = [376, 314];
/** Thumb of the OK hand, drawn in front of a held pack so its edge sits between index and thumb. */
export const THUMB_SRC = "/mascot/thumb.webp";

/** Pinch point relative to the right-arm box, as CSS percentages. */
export function pinchInArm(): { left: string; top: string } {
  const a = PARTS.armR;
  return { left: `${(((PINCH[0] - a.x) / a.w) * 100).toFixed(2)}%`, top: `${(((PINCH[1] - a.y) / a.h) * 100).toFixed(2)}%` };
}

/** Hip line of the upper body; tilts and leans rotate around it so the feet stay planted. */
export const UPPER_PIVOT: [number, number] = [346, 430];
/** Bottom of the body when sitting on an edge (legs dangle below this line). */
export const SEAT_LINE = 446 / CANVAS;

const pct = (v: number) => `${((v / CANVAS) * 100).toFixed(3)}%`;

export function boxStyle(p: Box): React.CSSProperties {
  return { left: pct(p.x), top: pct(p.y), width: pct(p.w), height: pct(p.h) };
}

export function originOf(p: Part): string {
  if (!p.pivot) return "50% 50%";
  const [px, py] = p.pivot;
  return `${(((px - p.x) / p.w) * 100).toFixed(2)}% ${(((py - p.y) / p.h) * 100).toFixed(2)}%`;
}

export const UPPER_ORIGIN = `${pct(UPPER_PIVOT[0])} ${pct(UPPER_PIVOT[1])}`;

/** Product packs the mascot can present (real packaging artwork). */
export const PACKS: Record<string, string> = {
  "kayseri-mantisi": "/mascot/pack-kayseri-mantisi.webp",
  "patatesli-hingel": "/mascot/pack-patatesli-hingel.webp",
};
export const DEFAULT_PACK = PACKS["kayseri-mantisi"];
