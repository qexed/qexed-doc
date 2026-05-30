"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { getDocsBreadcrumbs } from "@/lib/docs";

export default function DocsBreadcrumb() {
  const pathname = usePathname() ?? "/docs";
  const items = getDocsBreadcrumbs(pathname);

  if (items.length <= 1) {
    return null;
  }

  return (
    <nav className="docs-breadcrumb" aria-label="Breadcrumb">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <span key={`${item.href}:${index}`}>
            {!isLast ? (
              <Link href={item.href}>{item.title}</Link>
            ) : (
              <span aria-current="page">{item.title}</span>
            )}
            {!isLast && <span className="docs-breadcrumb-separator">/</span>}
          </span>
        );
      })}
    </nav>
  );
}
