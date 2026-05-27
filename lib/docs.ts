import configDocsVersions from "@/app/docs/config/versions.json";

export type DocsLocale = "zh-CN" | "en";
export type DocsConfigChannel = "stable" | "beta" | "dev";

export type ConfigDocsVersion = {
  channel: DocsConfigChannel;
  id: string;
  label: string;
  sourceRef: string;
  sourceSha: string;
  title: string;
};

export const CONFIG_DOCS_VERSIONS = configDocsVersions as Record<
  DocsConfigChannel,
  ConfigDocsVersion[]
>;

export const DOCS_LOCALES: DocsLocale[] = ["zh-CN", "en"];
export const DOCS_CONFIG_CHANNELS: DocsConfigChannel[] = ["stable", "beta", "dev"];

export const DOCS_LOCALE_LABELS: Record<DocsLocale, string> = {
  "zh-CN": "简体中文",
  en: "English",
};

export const DOCS_CONFIG_CHANNEL_LABELS: Record<
  DocsLocale,
  Record<DocsConfigChannel, string>
> = {
  "zh-CN": {
    stable: "正式版",
    beta: "测试版",
    dev: "开发版",
  },
  en: {
    stable: "Stable",
    beta: "Beta",
    dev: "Dev",
  },
};

export const DOCS_BRAND_LABELS: Record<DocsLocale, string> = {
  "zh-CN": "Qexed Docs",
  en: "Qexed Docs",
};

export const DOCS_NAVIGATION: Record<DocsLocale, Array<{ title: string; href: string }>> = {
  "zh-CN": [
    { title: "概览", href: "/docs" },
    { title: "安装与构建", href: "/docs/install" },
    { title: "AutoDoc文档系统",href:"/docs/autodoc"},
    { title: "配置说明", href: getDocsConfigHref("zh-CN") },
    
  ],
  en: [
    { title: "Overview", href: "/docs/en" },
    { title: "Install & Build", href: "/docs/install/en" },
    { title: "Configuration", href: getDocsConfigHref("en") },
  ],
};

export function getDocsHomeHref(locale: DocsLocale): string {
  return locale === "en" ? "/docs/en" : "/docs";
}

export function getDocsInstallHref(locale: DocsLocale): string {
  return locale === "en" ? "/docs/install/en" : "/docs/install";
}

export function getDocsConfigHref(locale: DocsLocale): string {
  return getDocsConfigChannelHref("stable", locale);
}

export function getSiteHomeHref(locale: DocsLocale): string {
  return locale === "en" ? "/en" : "/";
}

export function getDocsLocale(pathname: string): DocsLocale {
  const normalizedPath = normalizePathname(pathname);
  const configPath = getDocsConfigPath(normalizedPath);

  if (configPath) {
    return configPath.locale;
  }

  if (
    normalizedPath === "/en" ||
    normalizedPath.startsWith("/en/") ||
    normalizedPath === "/docs/en" ||
    normalizedPath.startsWith("/docs/en/") ||
    normalizedPath === "/docs/install/en" ||
    normalizedPath.startsWith("/docs/install/en/")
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

  const configPath = getDocsConfigPath(normalizedPath);
  if (configPath) {
    return getDocsConfigPathHref({
      channel: configPath.channel,
      versionId: configPath.versionId,
      locale,
      rest: configPath.rest,
    });
  }

  return null;
}

export function getDocsConfigChannel(pathname: string): DocsConfigChannel {
  return getDocsConfigPath(pathname)?.channel ?? "stable";
}

export function getDocsConfigVersionId(pathname: string): string {
  const configPath = getDocsConfigPath(pathname);
  return configPath?.versionId ?? getDefaultConfigVersionId(getDocsConfigChannel(pathname));
}

export function getDocsConfigVersionHref(
  locale: DocsLocale,
  channel: DocsConfigChannel,
  versionId: string,
): string {
  return getDocsConfigPathHref({ channel, versionId, locale, rest: "" });
}

export function getDocsConfigChannelHref(
  channel: DocsConfigChannel,
  locale: DocsLocale,
): string {
  const versionId = getDefaultConfigVersionId(channel);
  return versionId
    ? getDocsConfigVersionHref(locale, channel, versionId)
    : `/docs/config/${channel}`;
}

export function getDocsConfigChannelSwitchHref(
  pathname: string,
  channel: DocsConfigChannel,
): string | null {
  const configPath = getDocsConfigPath(pathname);

  if (!configPath) {
    return null;
  }

  return getDocsConfigPathHref({
    channel,
    versionId: getDefaultConfigVersionId(channel) ?? "",
    locale: configPath.locale,
    rest: configPath.rest,
  });
}

export function getDocsConfigVersionSwitchHref(
  pathname: string,
  versionId: string,
): string | null {
  const configPath = getDocsConfigPath(pathname);

  if (!configPath) {
    return null;
  }

  return getDocsConfigPathHref({
    channel: configPath.channel,
    versionId,
    locale: configPath.locale,
    rest: configPath.rest,
  });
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

  if (normalizedPath === "/docs/config") {
    return "app/docs/config/page.mdx";
  }

  const versionIndexMatch = normalizedPath.match(
    /^\/docs\/config\/(stable|beta|dev)\/([^/]+)$/,
  );
  if (versionIndexMatch) {
    return `app/docs/config/${versionIndexMatch[1]}/${versionIndexMatch[2]}/page.mdx`;
  }

  const configPath = getDocsConfigPath(normalizedPath);
  if (configPath) {
    const suffix = configPath.rest ? `/${configPath.rest}` : "";
    return `app/docs/config/${configPath.channel}/${configPath.versionId}/${configPath.locale}${suffix}/page.mdx`;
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

  const currentConfigPath = getDocsConfigPath(normalizedPath);
  const hrefConfigPath = getDocsConfigPath(normalizedHref);
  if (currentConfigPath && hrefConfigPath) {
    return true;
  }

  if (normalizedHref === "/docs") {
    return normalizedPath === "/docs";
  }

  return normalizedPath === normalizedHref || normalizedPath.startsWith(`${normalizedHref}/`);
}

function getDefaultConfigVersionId(channel: DocsConfigChannel): string {
  return CONFIG_DOCS_VERSIONS[channel][0]?.id ?? "";
}

function getDocsConfigPath(pathname: string): {
  channel: DocsConfigChannel;
  versionId: string;
  locale: DocsLocale;
  rest: string;
} | null {
  const normalizedPath = normalizePathname(pathname);
  const parts = normalizedPath.split("/").filter(Boolean);

  if (parts[0] !== "docs" || parts[1] !== "config") {
    return null;
  }

  if (!parts[2]) {
    return {
      channel: "stable",
      versionId: getDefaultConfigVersionId("stable"),
      locale: "zh-CN",
      rest: "",
    };
  }

  if (isDocsConfigChannel(parts[2])) {
    const channel = parts[2];
    const versionId = parts[3] && !isDocsLocale(parts[3]) ? parts[3] : getDefaultConfigVersionId(channel);
    const localeIndex = parts[3] && !isDocsLocale(parts[3]) ? 4 : 3;
    const locale = isDocsLocale(parts[localeIndex]) ? parts[localeIndex] : "zh-CN";
    const restStart = isDocsLocale(parts[localeIndex]) ? localeIndex + 1 : localeIndex;
    return { channel, versionId, locale, rest: parts.slice(restStart).join("/") };
  }

  if (isDocsLocale(parts[2])) {
    return {
      channel: "stable",
      versionId: getDefaultConfigVersionId("stable"),
      locale: parts[2],
      rest: parts.slice(3).join("/"),
    };
  }

  return null;
}

function getDocsConfigPathHref({
  channel,
  versionId,
  locale,
  rest,
}: {
  channel: DocsConfigChannel;
  versionId: string;
  locale: DocsLocale;
  rest: string;
}): string {
  const suffix = rest ? `/${rest}` : "";
  return versionId
    ? `/docs/config/${channel}/${versionId}/${locale}${suffix}`
    : `/docs/config/${channel}`;
}

function normalizePathname(pathname: string): string {
  const normalized = pathname.replace(/\/+$/, "");
  return normalized.length > 0 ? normalized : "/";
}

function isDocsLocale(value: string | undefined): value is DocsLocale {
  return value === "zh-CN" || value === "en";
}

function isDocsConfigChannel(value: string | undefined): value is DocsConfigChannel {
  return value === "stable" || value === "beta" || value === "dev";
}
