import configDocsVersions from "@/app/docs/config/versions.json";
import placeholderDocsVersions from "@/app/docs/placeholders/versions.json";
import pluginApiDocsVersions from "@/app/docs/plugin-api/versions.json";

export type DocsLocale = "zh-CN" | "en";
export type DocsConfigChannel = "stable" | "beta" | "dev";

export type ConfigDocsVersion = {
  channel: DocsConfigChannel;
  id: string;
  label: string;
  sourceRef: string;
  sourceSha: string;
  title: string;
  sourceDate?: string;
};

export type ConfigDocsVersionGroup = {
  dateKey: string;
  versions: ConfigDocsVersion[];
};

export type DocsNavGroup = {
  title: string;
  items: Array<{ title: string; href: string }>;
};

type DocsBreadcrumbItem = {
  title: string;
  href: string;
};

export const CONFIG_DOCS_VERSIONS = configDocsVersions as Record<
  DocsConfigChannel,
  ConfigDocsVersion[]
>;
export const PLACEHOLDER_DOCS_VERSIONS = placeholderDocsVersions as Record<
  DocsConfigChannel,
  ConfigDocsVersion[]
>;
export const PLUGIN_API_DOCS_VERSIONS = pluginApiDocsVersions as Record<
  DocsConfigChannel,
  ConfigDocsVersion[]
>;

// Only the newest snapshot of each channel is compiled. Older snapshots are
// copied into out/ from the previous deployment export, so their pages stay on
// this same site without being recompiled.
export function isBuiltConfigDocsVersion(channel: DocsConfigChannel, versionId: string): boolean {
  return CONFIG_DOCS_VERSIONS[channel][0]?.id === versionId;
}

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
    stable: "稳定版",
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

export const DOCS_NAVIGATION: Record<DocsLocale, DocsNavGroup[]> = {
  "zh-CN": [
    { title: "关于", items: [{ title: "文档概览", href: "/docs" }] },
    {
      title: "快速入门",
      items: [
        { title: "安装", href: "/docs/install" },
        { title: "插件安装", href: "/docs/install/plugins" },

        { title: "构建", href: "/docs/build" },

      ],
    },
    {
      title: "功能",
      items: [
        { title: "日志", href: "/docs/log" },
        { title: "语言与翻译", href: "/docs/language" },
        { title: "Mojang 数据缓存", href: "/docs/mojang-data" },
        { title: "连接与登录", href: "/docs/connection" },
        { title: "世界与生成", href: "/docs/world" },
        { title: "玩法", href: "/docs/play" },
        { title: "玩家数据", href: "/docs/player" },
        { title: "实体与 NPC", href: "/docs/entities" },
        { title: "插件与经济", href: "/docs/plugins" },
        { title: "控制台与服务器服务", href: "/docs/console" },
        { title: "占位符", href: getDocsPlaceholderHref("zh-CN") },
      ],
    },
    {
      title: "核心开发", items: [
        { title: "自动文档", href: "/docs/autodoc" },
        { title: "网络数据包", href: "/docs/protocol" },
      ]
    },
    { title: "插件 API", items: [{ title: "插件 API 说明", href: getDocsPluginApiHref("zh-CN") }] },
    { title: "配置文件", items: [{ title: "配置说明", href: getDocsConfigHref("zh-CN") }] },
  ],
  en: [
    { title: "About", items: [{ title: "Overview", href: "/docs/en" }] },
    {
      title: "Quick Start",
      items: [
        { title: "Install", href: "/docs/install/en" },
        { title: "Build (Developers)", href: "/docs/build/en" },
        { title: "Plugin Installation", href: "/docs/install/plugins/en" },
        { title: "AutoDoc", href: "/docs/autodoc/en" },
        { title: "Network Packets", href: "/docs/protocol/en" },
      ],
    },
    {
      title: "Features",
      items: [
        { title: "Logging", href: "/docs/log/en" },
        { title: "Mojang Data Cache", href: "/docs/mojang-data/en" },
        { title: "Placeholders", href: getDocsPlaceholderHref("en") },
      ],
    },
    { title: "Plugin API", items: [{ title: "Plugin API Guide", href: getDocsPluginApiHref("en") }] },
    { title: "Config Files", items: [{ title: "Configuration", href: getDocsConfigHref("en") }] },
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

export function getDocsPlaceholderHref(locale: DocsLocale): string {
  return getDocsPlaceholderChannelHref("dev", locale);
}

export function getDocsPluginApiHref(locale: DocsLocale): string {
  return getDocsPluginApiChannelHref("dev", locale);
}

export function getSiteHomeHref(locale: DocsLocale): string {
  return locale === "en" ? "/en" : "/";
}

export function getDocsLocale(pathname: string): DocsLocale {
  const normalizedPath = normalizePathname(pathname);
  const configPath = getDocsConfigPath(normalizedPath);
  const placeholderPath = getDocsPlaceholderPath(normalizedPath);
  const pluginApiPath = getDocsPluginApiPath(normalizedPath);

  if (configPath) {
    return configPath.locale;
  }

  if (placeholderPath) {
    return placeholderPath.locale;
  }

  if (pluginApiPath) {
    return pluginApiPath.locale;
  }

  if (normalizedPath === "/en" || normalizedPath.startsWith("/en/")) {
    return "en";
  }

  const docsParts = normalizedPath.split("/").filter(Boolean);
  if (docsParts[0] === "docs" && docsParts[docsParts.length - 1] === "en") {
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

  if (normalizedPath === "/docs/autodoc" || normalizedPath === "/docs/autodoc/en") {
    return locale === "en" ? "/docs/autodoc/en" : "/docs/autodoc";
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

  const placeholderPath = getDocsPlaceholderPath(normalizedPath);
  if (placeholderPath) {
    return getDocsPlaceholderPathHref({
      channel: placeholderPath.channel,
      versionId: placeholderPath.versionId,
      locale,
      rest: placeholderPath.rest,
    });
  }

  const pluginApiPath = getDocsPluginApiPath(normalizedPath);
  if (pluginApiPath) {
    return getDocsPluginApiPathHref({
      channel: pluginApiPath.channel,
      versionId: pluginApiPath.versionId,
      locale,
      rest: pluginApiPath.rest,
    });
  }

  const docsParts = normalizedPath.split("/").filter(Boolean);
  if (docsParts[0] !== "docs") {
    return null;
  }

  if (locale === "en") {
    if (docsParts[docsParts.length - 1] === "en") {
      return normalizedPath;
    }
    return `${normalizedPath}/en`;
  }

  if (docsParts[docsParts.length - 1] === "en") {
    const localizedParts = docsParts.slice(0, -1);
    return localizedParts.length > 0 ? `/${localizedParts.join("/")}` : "/docs";
  }

  return normalizedPath;
}

export function getDocsConfigChannel(pathname: string): DocsConfigChannel {
  return getDocsConfigPath(pathname)?.channel ?? "stable";
}

export function getDocsBreadcrumbs(pathname: string): DocsBreadcrumbItem[] {
  const normalizedPath = normalizePathname(pathname);
  const locale = getDocsLocale(normalizedPath);
  const homeTitle = locale === "en" ? "Docs" : "文档";
  const breadcrumbs: DocsBreadcrumbItem[] = [{ title: homeTitle, href: getDocsHomeHref(locale) }];

  if (normalizedPath === "/docs" || normalizedPath === "/docs/en") {
    return breadcrumbs;
  }

  if (normalizedPath === "/docs/install" || normalizedPath === "/docs/install/en") {
    breadcrumbs.push({
      title: locale === "en" ? "Install & Build" : "安装与构建",
      href: getDocsInstallHref(locale),
    });
    return breadcrumbs;
  }

  const configPath = getDocsConfigPath(normalizedPath);
  if (configPath) {
    const configTitle = locale === "en" ? "Configuration" : "配置说明";
    const channelTitle = DOCS_CONFIG_CHANNEL_LABELS[locale][configPath.channel];
    const versionTitle =
      CONFIG_DOCS_VERSIONS[configPath.channel].find((item) => item.id === configPath.versionId)
        ?.title ?? configPath.versionId;
    const baseHref = getDocsConfigVersionHref(locale, configPath.channel, configPath.versionId);

    breadcrumbs.push({ title: configTitle, href: getDocsConfigHref(locale) });
    breadcrumbs.push({
      title: channelTitle,
      href: getDocsConfigChannelHref(configPath.channel, locale),
    });
    breadcrumbs.push({ title: versionTitle, href: baseHref });

    if (configPath.rest) {
      const restParts = configPath.rest.split("/").filter(Boolean);
      restParts.forEach((part, index) => {
        const rest = restParts.slice(0, index + 1).join("/");
        breadcrumbs.push({
          title: formatBreadcrumbSegment(part),
          href: `${baseHref}/${rest}`,
        });
      });
    }

    return breadcrumbs;
  }

  const placeholderPath = getDocsPlaceholderPath(normalizedPath);
  if (placeholderPath) {
    const placeholderTitle = locale === "en" ? "Placeholders" : "占位符";
    const channelTitle = DOCS_CONFIG_CHANNEL_LABELS[locale][placeholderPath.channel];
    const versionTitle =
      PLACEHOLDER_DOCS_VERSIONS[placeholderPath.channel].find(
        (item) => item.id === placeholderPath.versionId,
      )?.title ?? placeholderPath.versionId;
    const baseHref = getDocsPlaceholderVersionHref(
      locale,
      placeholderPath.channel,
      placeholderPath.versionId,
    );

    breadcrumbs.push({ title: placeholderTitle, href: getDocsPlaceholderHref(locale) });
    breadcrumbs.push({
      title: channelTitle,
      href: getDocsPlaceholderChannelHref(placeholderPath.channel, locale),
    });
    breadcrumbs.push({ title: versionTitle, href: baseHref });

    return breadcrumbs;
  }

  const pluginApiPath = getDocsPluginApiPath(normalizedPath);
  if (pluginApiPath) {
    const pluginTitle = locale === "en" ? "Plugin API" : "插件 API";
    const channelTitle = DOCS_CONFIG_CHANNEL_LABELS[locale][pluginApiPath.channel];
    const versionTitle =
      PLUGIN_API_DOCS_VERSIONS[pluginApiPath.channel].find(
        (item) => item.id === pluginApiPath.versionId,
      )?.title ?? pluginApiPath.versionId;
    const baseHref = getDocsPluginApiVersionHref(
      locale,
      pluginApiPath.channel,
      pluginApiPath.versionId,
    );

    breadcrumbs.push({ title: pluginTitle, href: getDocsPluginApiHref(locale) });
    breadcrumbs.push({
      title: channelTitle,
      href: getDocsPluginApiChannelHref(pluginApiPath.channel, locale),
    });
    breadcrumbs.push({ title: versionTitle, href: baseHref });

    return breadcrumbs;
  }

  const docsPath = normalizedPath.replace(/^\/docs\/?/, "");
  if (!docsPath) {
    return breadcrumbs;
  }

  const parts = docsPath.split("/").filter(Boolean);
  const pathParts = [...parts];
  if (locale === "en" && pathParts[pathParts.length - 1] === "en") {
    pathParts.pop();
  }

  let currentPath = "/docs";
  pathParts.forEach((part) => {
    currentPath += `/${part}`;
    const href = locale === "en" ? `${currentPath}/en` : currentPath;
    breadcrumbs.push({ title: formatBreadcrumbSegment(part), href });
  });

  return breadcrumbs;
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
    rest: isBuiltConfigDocsVersion(configPath.channel, versionId) ? configPath.rest : "",
  });
}

export function getDocsConfigVersionGroups(channel: DocsConfigChannel): ConfigDocsVersionGroup[] {
  return getDocsVersionGroups(CONFIG_DOCS_VERSIONS[channel]);
}

export function getDocsPlaceholderChannel(pathname: string): DocsConfigChannel {
  return getDocsPlaceholderPath(pathname)?.channel ?? "dev";
}

export function getDocsPlaceholderVersionId(pathname: string): string {
  const placeholderPath = getDocsPlaceholderPath(pathname);
  return (
    placeholderPath?.versionId ??
    getDefaultPlaceholderVersionId(getDocsPlaceholderChannel(pathname))
  );
}

export function getDocsPlaceholderVersionHref(
  locale: DocsLocale,
  channel: DocsConfigChannel,
  versionId: string,
): string {
  return getDocsPlaceholderPathHref({ channel, versionId, locale, rest: "" });
}

export function getDocsPlaceholderChannelHref(
  channel: DocsConfigChannel,
  locale: DocsLocale,
): string {
  const versionId = getDefaultPlaceholderVersionId(channel);
  return versionId
    ? getDocsPlaceholderVersionHref(locale, channel, versionId)
    : `/docs/placeholders/${channel}`;
}

export function getDocsPlaceholderChannelSwitchHref(
  pathname: string,
  channel: DocsConfigChannel,
): string | null {
  const placeholderPath = getDocsPlaceholderPath(pathname);

  if (!placeholderPath) {
    return null;
  }

  return getDocsPlaceholderPathHref({
    channel,
    versionId: getDefaultPlaceholderVersionId(channel) ?? "",
    locale: placeholderPath.locale,
    rest: placeholderPath.rest,
  });
}

export function getDocsPlaceholderVersionSwitchHref(
  pathname: string,
  versionId: string,
): string | null {
  const placeholderPath = getDocsPlaceholderPath(pathname);

  if (!placeholderPath) {
    return null;
  }

  return getDocsPlaceholderPathHref({
    channel: placeholderPath.channel,
    versionId,
    locale: placeholderPath.locale,
    rest: placeholderPath.rest,
  });
}

export function getDocsPlaceholderVersionGroups(
  channel: DocsConfigChannel,
): ConfigDocsVersionGroup[] {
  return getDocsVersionGroups(PLACEHOLDER_DOCS_VERSIONS[channel]);
}

export function getDocsPluginApiChannel(pathname: string): DocsConfigChannel {
  return getDocsPluginApiPath(pathname)?.channel ?? "dev";
}

export function getDocsPluginApiVersionId(pathname: string): string {
  const pluginApiPath = getDocsPluginApiPath(pathname);
  return pluginApiPath?.versionId ?? getDefaultPluginApiVersionId(getDocsPluginApiChannel(pathname));
}

export function getDocsPluginApiVersionHref(
  locale: DocsLocale,
  channel: DocsConfigChannel,
  versionId: string,
): string {
  return getDocsPluginApiPathHref({ channel, versionId, locale, rest: "" });
}

export function getDocsPluginApiChannelHref(
  channel: DocsConfigChannel,
  locale: DocsLocale,
): string {
  const versionId = getDefaultPluginApiVersionId(channel);
  return versionId
    ? getDocsPluginApiVersionHref(locale, channel, versionId)
    : `/docs/plugin-api/${channel}`;
}

export function getDocsPluginApiChannelSwitchHref(
  pathname: string,
  channel: DocsConfigChannel,
): string | null {
  const pluginApiPath = getDocsPluginApiPath(pathname);

  if (!pluginApiPath) {
    return null;
  }

  return getDocsPluginApiPathHref({
    channel,
    versionId: getDefaultPluginApiVersionId(channel) ?? "",
    locale: pluginApiPath.locale,
    rest: pluginApiPath.rest,
  });
}

export function getDocsPluginApiVersionSwitchHref(
  pathname: string,
  versionId: string,
): string | null {
  const pluginApiPath = getDocsPluginApiPath(pathname);

  if (!pluginApiPath) {
    return null;
  }

  return getDocsPluginApiPathHref({
    channel: pluginApiPath.channel,
    versionId,
    locale: pluginApiPath.locale,
    rest: pluginApiPath.rest,
  });
}

export function getDocsPluginApiVersionGroups(
  channel: DocsConfigChannel,
): ConfigDocsVersionGroup[] {
  return getDocsVersionGroups(PLUGIN_API_DOCS_VERSIONS[channel]);
}

function getDocsVersionGroups(versions: ConfigDocsVersion[]): ConfigDocsVersionGroup[] {
  const groups = new Map<string, ConfigDocsVersion[]>();

  versions.forEach((version) => {
    const dateKey = normalizeVersionDate(version.sourceDate);
    const bucket = groups.get(dateKey);
    if (bucket) {
      bucket.push(version);
      return;
    }
    groups.set(dateKey, [version]);
  });

  const sortedDateKeys = Array.from(groups.keys()).sort((a, b) => {
    if (a === "unknown") {
      return 1;
    }
    if (b === "unknown") {
      return -1;
    }
    return a < b ? 1 : -1;
  });

  return sortedDateKeys.map((dateKey) => ({
    dateKey,
    versions: groups.get(dateKey) ?? [],
  }));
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

  if (normalizedPath === "/docs/placeholders") {
    return "app/docs/placeholders/page.mdx";
  }

  if (normalizedPath === "/docs/plugin-api") {
    return "app/docs/plugin-api/page.mdx";
  }

  const versionIndexMatch = normalizedPath.match(/^\/docs\/config\/(stable|beta|dev)\/([^/]+)$/);
  if (versionIndexMatch) {
    return `app/docs/config/${versionIndexMatch[1]}/${versionIndexMatch[2]}/page.mdx`;
  }

  const placeholderVersionIndexMatch = normalizedPath.match(
    /^\/docs\/placeholders\/(stable|beta|dev)\/([^/]+)$/,
  );
  if (placeholderVersionIndexMatch) {
    return `app/docs/placeholders/${placeholderVersionIndexMatch[1]}/${placeholderVersionIndexMatch[2]}/page.mdx`;
  }

  const pluginApiVersionIndexMatch = normalizedPath.match(
    /^\/docs\/plugin-api\/(stable|beta|dev)\/([^/]+)$/,
  );
  if (pluginApiVersionIndexMatch) {
    return `app/docs/plugin-api/${pluginApiVersionIndexMatch[1]}/${pluginApiVersionIndexMatch[2]}/page.mdx`;
  }

  const configPath = getDocsConfigPath(normalizedPath);
  if (configPath) {
    const suffix = configPath.rest ? `/${configPath.rest}` : "";
    return `app/docs/config/${configPath.channel}/${configPath.versionId}/${configPath.locale}${suffix}/page.mdx`;
  }

  const placeholderPath = getDocsPlaceholderPath(normalizedPath);
  if (placeholderPath) {
    const suffix = placeholderPath.rest ? `/${placeholderPath.rest}` : "";
    return `app/docs/placeholders/${placeholderPath.channel}/${placeholderPath.versionId}/${placeholderPath.locale}${suffix}/page.mdx`;
  }

  const pluginApiPath = getDocsPluginApiPath(normalizedPath);
  if (pluginApiPath) {
    const suffix = pluginApiPath.rest ? `/${pluginApiPath.rest}` : "";
    return `app/docs/plugin-api/${pluginApiPath.channel}/${pluginApiPath.versionId}/${pluginApiPath.locale}${suffix}/page.mdx`;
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

  if (
    normalizedPath === "/docs/placeholders" &&
    normalizedHref.startsWith("/docs/placeholders/")
  ) {
    return true;
  }

  if (
    normalizedPath === "/docs/plugin-api" &&
    normalizedHref.startsWith("/docs/plugin-api/")
  ) {
    return true;
  }

  const currentConfigPath = getDocsConfigPath(normalizedPath);
  const hrefConfigPath = getDocsConfigPath(normalizedHref);
  if (currentConfigPath && hrefConfigPath) {
    return true;
  }

  const currentPlaceholderPath = getDocsPlaceholderPath(normalizedPath);
  const hrefPlaceholderPath = getDocsPlaceholderPath(normalizedHref);
  if (currentPlaceholderPath && hrefPlaceholderPath) {
    return true;
  }

  const currentPluginApiPath = getDocsPluginApiPath(normalizedPath);
  const hrefPluginApiPath = getDocsPluginApiPath(normalizedHref);
  if (currentPluginApiPath && hrefPluginApiPath) {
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

function getDefaultPlaceholderVersionId(channel: DocsConfigChannel): string {
  return PLACEHOLDER_DOCS_VERSIONS[channel][0]?.id ?? "";
}

function getDefaultPluginApiVersionId(channel: DocsConfigChannel): string {
  return PLUGIN_API_DOCS_VERSIONS[channel][0]?.id ?? "";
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

function getDocsPlaceholderPath(pathname: string): {
  channel: DocsConfigChannel;
  versionId: string;
  locale: DocsLocale;
  rest: string;
} | null {
  const normalizedPath = normalizePathname(pathname);
  const parts = normalizedPath.split("/").filter(Boolean);

  if (parts[0] !== "docs" || parts[1] !== "placeholders") {
    return null;
  }

  if (!parts[2]) {
    return {
      channel: "dev",
      versionId: getDefaultPlaceholderVersionId("dev"),
      locale: "zh-CN",
      rest: "",
    };
  }

  if (isDocsConfigChannel(parts[2])) {
    const channel = parts[2];
    const versionId =
      parts[3] && !isDocsLocale(parts[3])
        ? parts[3]
        : getDefaultPlaceholderVersionId(channel);
    const localeIndex = parts[3] && !isDocsLocale(parts[3]) ? 4 : 3;
    const locale = isDocsLocale(parts[localeIndex]) ? parts[localeIndex] : "zh-CN";
    const restStart = isDocsLocale(parts[localeIndex]) ? localeIndex + 1 : localeIndex;
    return { channel, versionId, locale, rest: parts.slice(restStart).join("/") };
  }

  if (isDocsLocale(parts[2])) {
    return {
      channel: "dev",
      versionId: getDefaultPlaceholderVersionId("dev"),
      locale: parts[2],
      rest: parts.slice(3).join("/"),
    };
  }

  return null;
}

function getDocsPlaceholderPathHref({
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
    ? `/docs/placeholders/${channel}/${versionId}/${locale}${suffix}`
    : `/docs/placeholders/${channel}`;
}

function getDocsPluginApiPath(pathname: string): {
  channel: DocsConfigChannel;
  versionId: string;
  locale: DocsLocale;
  rest: string;
} | null {
  const normalizedPath = normalizePathname(pathname);
  const parts = normalizedPath.split("/").filter(Boolean);

  if (parts[0] !== "docs" || parts[1] !== "plugin-api") {
    return null;
  }

  if (!parts[2]) {
    return {
      channel: "dev",
      versionId: getDefaultPluginApiVersionId("dev"),
      locale: "zh-CN",
      rest: "",
    };
  }

  if (isDocsConfigChannel(parts[2])) {
    const channel = parts[2];
    const versionId =
      parts[3] && !isDocsLocale(parts[3]) ? parts[3] : getDefaultPluginApiVersionId(channel);
    const localeIndex = parts[3] && !isDocsLocale(parts[3]) ? 4 : 3;
    const locale = isDocsLocale(parts[localeIndex]) ? parts[localeIndex] : "zh-CN";
    const restStart = isDocsLocale(parts[localeIndex]) ? localeIndex + 1 : localeIndex;
    return { channel, versionId, locale, rest: parts.slice(restStart).join("/") };
  }

  if (isDocsLocale(parts[2])) {
    return {
      channel: "dev",
      versionId: getDefaultPluginApiVersionId("dev"),
      locale: parts[2],
      rest: parts.slice(3).join("/"),
    };
  }

  return null;
}

function getDocsPluginApiPathHref({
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
    ? `/docs/plugin-api/${channel}/${versionId}/${locale}${suffix}`
    : `/docs/plugin-api/${channel}`;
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

function formatBreadcrumbSegment(segment: string): string {
  const decoded = decodeURIComponent(segment);
  return decoded.replace(/[-_]/g, " ");
}

function normalizeVersionDate(value: string | undefined): string {
  if (!value) {
    return "unknown";
  }

  const matched = value.match(/^\d{4}-\d{2}-\d{2}$/);
  return matched ? value : "unknown";
}
