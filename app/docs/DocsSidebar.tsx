"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  DOCS_BRAND_LABELS,
  DOCS_LOCALE_LABELS,
  DOCS_NAVIGATION,
  DOCS_LOCALES,
  getDocsLocale,
  getDocsLocalizedHref,
  isDocsNavigationActive,
} from "@/lib/docs";

export default function DocsSidebar() {
  const pathname = usePathname() ?? "/docs";
  const locale = getDocsLocale(pathname);

  return (
    <aside className="docs-sidebar">
      <div className="docs-sidebar-header">
        <strong className="d-block">{DOCS_BRAND_LABELS[locale]}</strong>
        <div className="docs-language-switcher" aria-label="语言切换">
          {DOCS_LOCALES.map((item) => {
            const targetHref = getDocsLocalizedHref(pathname, item);

            if (!targetHref) {
              return null;
            }

            return (
              <Link
                key={item}
                href={targetHref}
                className={item === locale ? "active" : undefined}
                aria-current={item === locale ? "page" : undefined}
              >
                {DOCS_LOCALE_LABELS[item]}
              </Link>
            );
          })}
        </div>
      </div>
      {DOCS_NAVIGATION[locale].map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={isDocsNavigationActive(pathname, item.href) ? "page" : undefined}
        >
          {item.title}
        </Link>
      ))}
    </aside>
  );
}
