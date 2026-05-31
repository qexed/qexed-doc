"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo } from "react";
import {
  DOCS_CONFIG_CHANNEL_LABELS,
  DOCS_CONFIG_CHANNELS,
  getDocsLocale,
  getDocsPluginApiChannel,
  getDocsPluginApiChannelSwitchHref,
  getDocsPluginApiVersionGroups,
  getDocsPluginApiVersionId,
  getDocsPluginApiVersionSwitchHref,
} from "@/lib/docs";

export default function DocsPluginApiVersionSwitcher() {
  const pathname = usePathname() ?? "/docs";
  const isPluginApiPath = pathname.startsWith("/docs/plugin-api");
  const channel = getDocsPluginApiChannel(pathname);
  const versionId = getDocsPluginApiVersionId(pathname);
  const locale = getDocsLocale(pathname);
  const channelLinks = DOCS_CONFIG_CHANNELS.map((item) => ({
    channel: item,
    href: getDocsPluginApiChannelSwitchHref(pathname, item),
  })).filter((item): item is { channel: typeof item.channel; href: string } => item.href !== null);
  const versionGroups = useMemo(() => getDocsPluginApiVersionGroups(channel), [channel]);
  const allVersions = useMemo(
    () => versionGroups.flatMap((group) => group.versions),
    [versionGroups],
  );
  const defaultDate = useMemo(
    () =>
      versionGroups.find((group) => group.versions.some((version) => version.id === versionId))
        ?.dateKey ?? versionGroups[0]?.dateKey ?? "unknown",
    [versionGroups, versionId],
  );
  const selectedVersions = useMemo(
    () => versionGroups.find((group) => group.dateKey === defaultDate)?.versions ?? [],
    [versionGroups, defaultDate],
  );
  const effectiveCommit =
    channel === "dev"
      ? selectedVersions.some((version) => version.id === versionId)
        ? versionId
        : selectedVersions[0]?.id ?? versionId
      : versionId;

  if (!isPluginApiPath || channelLinks.length === 0) {
    return null;
  }

  const navigateToVersion = (targetVersionId: string) => {
    const href = getDocsPluginApiVersionSwitchHref(pathname, targetVersionId);
    if (href) {
      window.location.assign(href);
    }
  };
  const dateLabel = locale === "en" ? "Date" : "日期";
  const commitLabel = locale === "en" ? "Commit" : "提交";

  return (
    <div className="docs-config-version-tools">
      <nav
        className="docs-config-channel-switcher"
        aria-label={locale === "en" ? "Plugin API channel" : "插件 API 通道"}
      >
        {channelLinks.map(({ channel: item, href }) => (
          <Link key={item} href={href} aria-current={item === channel ? "page" : undefined}>
            {DOCS_CONFIG_CHANNEL_LABELS[locale][item]}
          </Link>
        ))}
      </nav>

      {allVersions.length > 0 && (
        <>
          {channel === "dev" && versionGroups.length > 0 && (
            <label className="docs-config-version-select">
              <span>{dateLabel}</span>
              <select
                value={defaultDate}
                aria-label={locale === "en" ? "Plugin API date group" : "插件 API 日期分组"}
                onChange={(event) => {
                  const targetGroup = versionGroups.find(
                    (group) => group.dateKey === event.target.value,
                  );
                  const targetCommit = targetGroup?.versions[0]?.id;
                  if (targetCommit) {
                    navigateToVersion(targetCommit);
                  }
                }}
              >
                {versionGroups.map((group) => (
                  <option key={group.dateKey} value={group.dateKey}>
                    {group.dateKey === "unknown"
                      ? locale === "en"
                        ? "Unknown date"
                        : "未标注日期"
                      : group.dateKey}
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className="docs-config-version-select">
            <span>{commitLabel}</span>
            <select
              value={effectiveCommit}
              aria-label={locale === "en" ? "Plugin API commit" : "插件 API 提交"}
              onChange={(event) => navigateToVersion(event.target.value)}
            >
              {(channel === "dev" ? selectedVersions : allVersions).map((version) => (
                <option key={version.id} value={version.id}>
                  {version.label}
                </option>
              ))}
            </select>
          </label>
        </>
      )}
    </div>
  );
}
