import Link from "@/i18n/link";
import { JsonLd, breadcrumbJsonLd } from "@/lib/seo";
import { IconChevron } from "../icons";
import { getLocale, getT } from "@/i18n/server";
import { localizePath } from "@/i18n/routing";

export async function Breadcrumbs({ items }: { items: { name: string; path: string }[] }) {
  const [t, locale] = await Promise.all([getT(), getLocale()]);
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
      {/* Structured data uses the public URLs of the current language. */}
      <JsonLd data={breadcrumbJsonLd(all.map((it) => ({ name: it.name, path: localizePath(it.path, locale) })))} />
    </>
  );
}
