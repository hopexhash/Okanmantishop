/**
 * Brand transition: the red curtain with the Okan Foods logo (same look as the opening animation).
 * `coverScreen()` slides it up over the page; the next page load then lifts it again through the
 * opening-animation script in the root layout. `label` (language switch) is carried over that
 * reload through sessionStorage so the same text stays on screen.
 */
export const SWITCH_KEY = "om_switch";
const LOGO = "/brand/okan-foods-logo-white.svg";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
export const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function preloadCurtain() {
  const i = new Image();
  i.src = LOGO;
}

export async function coverScreen(label?: { eyebrow: string; name: string }) {
  if (reducedMotion()) return;
  try {
    sessionStorage.setItem(SWITCH_KEY, JSON.stringify(label ?? {}));
  } catch {}
  const el = document.createElement("div");
  el.className = "om-cover";
  el.setAttribute("aria-hidden", "true");
  const img = document.createElement("img");
  img.src = LOGO;
  img.alt = "";
  img.className = "om-cover-logo";
  el.append(img);
  if (label) {
    const l = document.createElement("p");
    l.className = "om-cover-label";
    const e = document.createElement("span");
    e.textContent = label.eyebrow;
    const n = document.createElement("strong");
    n.textContent = label.name;
    l.append(e, n);
    el.append(l);
  }
  document.body.append(el);
  // Browser chrome (iOS status/tool bar) follows the curtain colour.
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", "#BD1E2C"));
  document.documentElement.style.backgroundColor = "#BD1E2C";
  void el.offsetHeight; // start the transition from the off-screen position
  el.dataset.in = "";
  await wait(label ? 1100 : 850);
}

/** Smoothly scrolls to the top and resolves once there (or after `max` ms). */
export function scrollToTop(max = 1200) {
  return new Promise<void>((resolve) => {
    if (window.scrollY < 2) return resolve();
    window.scrollTo({ top: 0, behavior: reducedMotion() ? "auto" : "smooth" });
    const t0 = performance.now();
    const tick = () => (window.scrollY < 2 || performance.now() - t0 > max ? resolve() : requestAnimationFrame(tick));
    requestAnimationFrame(tick);
  });
}
