"use client";

import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, type ComponentProps } from "react";
import { useLocale } from "./client";
import { localizePath, parsePath } from "./routing";

/**
 * next/link that takes internal (Dutch) paths and points them at the current language:
 * <Link href="/producten"> → /en/products on the English site. External and #hash links pass through.
 */
export default function Link({ href, ...props }: ComponentProps<typeof NextLink>) {
  const locale = useLocale();
  const to = typeof href === "string" ? localizePath(href, locale) : href;
  return <NextLink href={to} {...props} />;
}

/** Internal path → public path in the current language (for router.push, window.location, <a>). */
export function useLhref() {
  const locale = useLocale();
  return (path: string) => localizePath(path, locale);
}

/** Current page as internal (Dutch) path, e.g. "/producten" on /en/products. */
export function useInternalPathname() {
  const pathname = usePathname();
  return useMemo(() => parsePath(pathname).internal, [pathname]);
}

/** useRouter whose push/replace take internal paths. */
export function useLocalizedRouter() {
  const router = useRouter();
  const locale = useLocale();
  return useMemo(
    () => ({
      ...router,
      push: (path: string, opts?: Parameters<typeof router.push>[1]) => router.push(localizePath(path, locale), opts),
      replace: (path: string, opts?: Parameters<typeof router.replace>[1]) => router.replace(localizePath(path, locale), opts),
    }),
    [router, locale],
  );
}
