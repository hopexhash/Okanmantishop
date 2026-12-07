"use client";

import { IconMinus, IconPlus } from "../icons";
import { useT } from "@/i18n/client";

export function QuantityStepper({
  value,
  onChange,
  max = 99,
  min = 1,
  size = "md",
  label: labelProp,
}: {
  value: number;
  onChange: (n: number) => void;
  max?: number;
  min?: number;
  size?: "sm" | "md";
  label?: string;
}) {
  const t = useT();
  const label = labelProp ?? t("product.quantity");
  const h = size === "sm" ? "h-9" : "h-[3.25rem]";
  const w = size === "sm" ? "w-9" : "w-11";
  return (
    <div className={`inline-flex items-stretch rounded-sm border border-line bg-white ${h}`} role="group" aria-label={label}>
      <button type="button" className={`${w} inline-flex items-center justify-center transition-colors hover:text-red disabled:opacity-30`} onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label={t("product.decrease")}>
        <IconMinus size={16} />
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={value}
        onChange={(e) => {
          const n = parseInt(e.target.value, 10);
          if (!Number.isNaN(n)) onChange(Math.max(min, Math.min(max, n)));
        }}
        className="w-10 bg-transparent text-center text-sm font-semibold outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
        aria-label={label}
      />
      <button type="button" className={`${w} inline-flex items-center justify-center transition-colors hover:text-red disabled:opacity-30`} onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label={t("product.increase")}>
        <IconPlus size={16} />
      </button>
    </div>
  );
}
