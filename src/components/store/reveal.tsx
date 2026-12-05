"use client";

import { useEffect } from "react";

const SELECTOR = "[data-reveal]:not(.is-visible)";

/**
 * Adds .is-visible to [data-reveal] elements when they enter the viewport.
 *
 * One IntersectionObserver for the whole session, plus a MutationObserver so elements that are
 * rendered later are picked up too: streamed (Suspense) content, client navigations, and lists
 * re-rendered after sorting or filtering. A failsafe reveals anything still hidden after a few
 * seconds, so content can never stay invisible.
 */
export function RevealObserver() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!("IntersectionObserver" in window) || reduce) {
      const showAll = () => document.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => el.classList.add("is-visible"));
      showAll();
      const mo = new MutationObserver(showAll);
      mo.observe(document.body, { childList: true, subtree: true });
      return () => mo.disconnect();
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    // Content is only hidden once this observer runs (never while JS is still loading).
    // Anything already on screen is marked visible first, so nothing flickers.
    document.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) el.classList.add("is-visible");
    });
    document.documentElement.classList.add("reveal-ready");

    const watched = new WeakSet<Element>();
    const scan = (root: ParentNode = document) => {
      root.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => {
        if (watched.has(el)) return;
        watched.add(el);
        io.observe(el);
      });
    };
    scan();

    let queued = false;
    const mo = new MutationObserver((records) => {
      if (queued) return;
      if (!records.some((r) => r.addedNodes.length)) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        scan();
      });
    });
    mo.observe(document.body, { childList: true, subtree: true });

    // Failsafe: anything already above the fold or missed for any reason becomes visible.
    const failsafe = setInterval(() => {
      document.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) el.classList.add("is-visible");
      });
    }, 1500);

    return () => {
      io.disconnect();
      mo.disconnect();
      clearInterval(failsafe);
    };
  }, []);
  return null;
}
