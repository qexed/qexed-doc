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
      <div className="docs-sidebar-groups">
        {DOCS_NAVIGATION[locale].map((group) => (
          (() => {
            const activeHref = group.items
              .filter((item) => isDocsNavigationActive(pathname, item.href))
              .sort((a, b) => b.href.length - a.href.length)[0]?.href;

            return (
              <section key={group.title} className="docs-sidebar-group">
                <h3>{group.title}</h3>
                {group.items.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={item.href === activeHref ? "page" : undefined}
                  >
                    {item.title}
                  </Link>
                ))}
              </section>
            );
          })()
        ))}
      </div>
    </aside>
  );
}
