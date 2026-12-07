import Link from "@/i18n/link";
import { JsonLd, breadcrumbJsonLd } from "@/lib/seo";
import { IconChevron } from "../icons";
import { getT } from "@/i18n/server";

export async function Breadcrumbs({ items }: { items: { name: string; path: string }[] }) {
  const t = await getT();
  const all = [{ name: t("common.home"), path: "/" }, ...items];
  return (
    <>
      <nav aria-label={t("common.breadcrumb")} className="text-xs text-stone">
        <ol className="flex flex-wrap items-center gap-1.5">
          {all.map((it, i) => (
            <li key={it.path} className="flex items-center gap-1.5">
              {i > 0 && <IconChevron size={12} aria-hidden />}
              {i === all.length - 1 ? (
                <span aria-current="page" className="text-ink">{it.name}</span>
              ) : (
                <Link href={it.path} className="hover:text-red">{it.name}</Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd data={breadcrumbJsonLd(all)} />
    </>
  );
}
