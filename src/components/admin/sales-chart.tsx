"use client";

import { useState } from "react";
import { formatPrice } from "@/lib/money";

type Point = { day: string; revenue: number; n: number };

/** Single-series daily revenue bars: brand red marks, recessive grid, per-bar hover tooltip, table fallback. */
export function SalesChart({ data }: { data: Point[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 900;
  const H = 240;
  const pad = { l: 64, r: 8, t: 12, b: 28 };
  const max = Math.max(...data.map((d) => d.revenue), 0);
  const niceMax = max === 0 ? 10000 : niceCeil(max);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(niceMax * f));
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const step = iw / data.length;
  const bw = Math.max(2, step - 2); // 2px surface gap between adjacent bars
  const y = (v: number) => pad.t + ih - (v / niceMax) * ih;
  const total = data.reduce((s, d) => s + d.revenue, 0);
  const label = (day: string) => new Date(day + "T12:00:00").toLocaleDateString("nl-NL", { day: "numeric", month: "short" });

  return (
    <div className="relative">
      {total === 0 && <p className="mb-2 text-sm text-stone">Nog geen betaalde bestellingen in deze periode.</p>}
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Omzet per dag, laatste ${data.length} dagen. Totaal ${formatPrice(total)}.`} onMouseLeave={() => setHover(null)}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="var(--color-line)" strokeWidth={1} />
            <text x={pad.l - 8} y={y(t)} textAnchor="end" dominantBaseline="middle" fontSize="11" fill="var(--color-stone)">
              {formatPrice(t).replace(",00", "")}
            </text>
          </g>
        ))}
        {data.map((d, i) => {
          const x = pad.l + i * step + 1;
          const top = y(d.revenue);
          const h = pad.t + ih - top;
          return (
            <g key={d.day}>
              {h > 0 && <path d={roundedTop(x, top, bw, h, Math.min(4, bw / 2, h))} fill="var(--color-red)" opacity={hover === null || hover === i ? 1 : 0.45} />}
              {/* Hit target larger than the mark */}
              <rect x={pad.l + i * step} y={pad.t} width={step} height={ih} fill="transparent" onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} tabIndex={-1} />
              {(i === 0 || i === data.length - 1 || i % 7 === 0) && (
                <text x={x + bw / 2} y={H - 8} textAnchor="middle" fontSize="11" fill="var(--color-stone)">{label(d.day)}</text>
              )}
            </g>
          );
        })}
      </svg>
      {hover !== null && data[hover] && (
        <div
          className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-sm bg-ink px-3 py-2 text-xs text-white shadow-lg"
          style={{ left: `${((pad.l + hover * step + step / 2) / W) * 100}%` }}
        >
          <p className="font-semibold">{label(data[hover].day)}</p>
          <p>{formatPrice(data[hover].revenue)} · {data[hover].n} bestelling{data[hover].n === 1 ? "" : "en"}</p>
        </div>
      )}
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-stone">Toon als tabel</summary>
        <table className="admin-table mt-2">
          <thead><tr><th>Datum</th><th>Bestellingen</th><th className="text-right">Omzet</th></tr></thead>
          <tbody>
            {data.filter((d) => d.n > 0).map((d) => (
              <tr key={d.day}><td>{label(d.day)}</td><td>{d.n}</td><td className="text-right">{formatPrice(d.revenue)}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}

function niceCeil(v: number) {
  const mag = Math.pow(10, Math.floor(Math.log10(v)));
  for (const m of [1, 2, 2.5, 5, 10]) if (m * mag >= v) return m * mag;
  return 10 * mag;
}

function roundedTop(x: number, y: number, w: number, h: number, r: number) {
  return `M${x},${y + h} V${y + r} Q${x},${y} ${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h} Z`;
}
