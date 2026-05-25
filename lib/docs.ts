export type DocsLocale = "zh-CN" | "en";

export const DOCS_LOCALES: DocsLocale[] = ["zh-CN", "en"];

export const DOCS_LOCALE_LABELS: Record<DocsLocale, string> = {
  "zh-CN": "简体中文",
  en: "English",
};

export const DOCS_BRAND_LABELS: Record<DocsLocale, string> = {
  "zh-CN": "Qexed Docs",
  en: "Qexed Docs",
};

export const DOCS_NAVIGATION: Record<DocsLocale, Array<{ title: string; href: string }>> = {
  "zh-CN": [
    { title: "概览", href: "/docs" },
    { title: "安装与构建", href: "/docs/install" },
    { title: "配置说明", href: "/docs/config/zh-CN" },
  ],
  en: [
    { title: "Overview", href: "/docs/en" },
    { title: "Install & Build", href: "/docs/install/en" },
    { title: "Configuration", href: "/docs/config/en" },
  ],
};

export function getDocsHomeHref(locale: DocsLocale): string {
  return locale === "en" ? "/docs/en" : "/docs";
}

export function getDocsInstallHref(locale: DocsLocale): string {
  return locale === "en" ? "/docs/install/en" : "/docs/install";
}

export function getDocsConfigHref(locale: DocsLocale): string {
  return locale === "en" ? "/docs/config/en" : "/docs/config/zh-CN";
}

export function getSiteHomeHref(locale: DocsLocale): string {
  return locale === "en" ? "/en" : "/";
}

function normalizePathname(pathname: string): string {
  const normalized = pathname.replace(/\/+$/, "");
  return normalized.length > 0 ? normalized : "/";
}

export function getDocsLocale(pathname: string): DocsLocale {
  const normalizedPath = normalizePathname(pathname);

  if (
    normalizedPath === "/en" ||
    normalizedPath.startsWith("/en/") ||
    normalizedPath === "/docs/en" ||
    normalizedPath.startsWith("/docs/en/") ||
    normalizedPath === "/docs/install/en" ||
    normalizedPath.startsWith("/docs/install/en/") ||
    normalizedPath === "/docs/config/en" ||
    normalizedPath.startsWith("/docs/config/en/")
  ) {
    return "en";
  }

  return "zh-CN";
}

export function getSiteLocalizedHref(pathname: string, locale: DocsLocale): string | null {
  const normalizedPath = normalizePathname(pathname);

  if (normalizedPath === "/" || normalizedPath === "/en") {
    return getSiteHomeHref(locale);
  }

  return getDocsLocalizedHref(pathname, locale);
}

export function getDocsLocalizedHref(pathname: string, locale: DocsLocale): string | null {
  const normalizedPath = normalizePathname(pathname);

  if (normalizedPath === "/docs" || normalizedPath === "/docs/en") {
    return locale === "en" ? "/docs/en" : "/docs";
  }

  if (normalizedPath === "/docs/install" || normalizedPath === "/docs/install/en") {
    return locale === "en" ? "/docs/install/en" : "/docs/install";
  }

  if (normalizedPath === "/docs/config") {
    return locale === "en" ? "/docs/config/en" : "/docs/config/zh-CN";
  }

  const configZhPrefix = "/docs/config/zh-CN";
  const configEnPrefix = "/docs/config/en";

  if (normalizedPath === configZhPrefix || normalizedPath.startsWith(`${configZhPrefix}/`)) {
    return locale === "en"
      ? `/docs/config/en${normalizedPath.slice(configZhPrefix.length)}`
      : normalizedPath;
  }

  if (normalizedPath === configEnPrefix || normalizedPath.startsWith(`${configEnPrefix}/`)) {
    return locale === "zh-CN"
      ? `/docs/config/zh-CN${normalizedPath.slice(configEnPrefix.length)}`
      : normalizedPath;
  }

  return null;
}

export function getDocsSourcePath(pathname: string): string {
  const normalizedPath = normalizePathname(pathname);

  if (normalizedPath === "/docs" || normalizedPath === "/docs/en") {
    return normalizedPath === "/docs/en" ? "app/docs/en/page.mdx" : "app/docs/page.mdx";
  }

  if (normalizedPath === "/docs/install" || normalizedPath === "/docs/install/en") {
    return normalizedPath === "/docs/install/en"
      ? "app/docs/install/en/page.mdx"
      : "app/docs/install/page.mdx";
  }

  const docsPath = normalizedPath.replace(/^\/docs\/?/, "");
  return `app/docs/${docsPath}/page.mdx`;
}

export function isDocsNavigationActive(pathname: string, href: string): boolean {
  const normalizedPath = normalizePathname(pathname);
  const normalizedHref = normalizePathname(href);

  if (normalizedPath === "/docs/config" && normalizedHref.startsWith("/docs/config/")) {
    return true;
  }

  if (normalizedHref === "/docs") {
    return normalizedPath === "/docs";
  }

  return normalizedPath === normalizedHref || normalizedPath.startsWith(`${normalizedHref}/`);
}
