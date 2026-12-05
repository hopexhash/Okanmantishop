import Link from "next/link";
import type { schema } from "@/db";
import { formatPrice } from "@/lib/money";
import { StatusBadge } from "./order-details";

export function OrderList({ orders }: { orders: (typeof schema.orders.$inferSelect)[] }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {orders.map((o) => (
        <li key={o.id}>
          <Link href={`/account/bestellingen/${o.number}`} className="grid grid-cols-2 items-center gap-3 py-5 hover:bg-ivory/60 sm:grid-cols-4 sm:px-3">
            <span className="font-semibold">{o.number}</span>
            <span className="text-right text-sm text-stone sm:text-left">{o.createdAt.toLocaleDateString("nl-NL", { day: "numeric", month: "short", year: "numeric" })}</span>
            <span><StatusBadge status={o.status} /></span>
            <span className="text-right font-semibold">{formatPrice(o.total)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
