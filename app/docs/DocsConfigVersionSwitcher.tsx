"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo } from "react";
import {
  DOCS_CONFIG_CHANNEL_LABELS,
  DOCS_CONFIG_CHANNELS,
  getDocsConfigChannel,
  getDocsConfigChannelSwitchHref,
  getDocsConfigVersionGroups,
  getDocsConfigVersionId,
  getDocsConfigVersionSwitchHref,
  getDocsLocale,
} from "@/lib/docs";

export default function DocsConfigVersionSwitcher() {
  const pathname = usePathname() ?? "/docs";
  const isConfigPath = pathname.startsWith("/docs/config");
  const channel = getDocsConfigChannel(pathname);
  const versionId = getDocsConfigVersionId(pathname);
  const locale = getDocsLocale(pathname);
  const navigateToVersion = (targetVersionId: string) => {
    const href = getDocsConfigVersionSwitchHref(pathname, targetVersionId);
    if (!href) {
      return;
    }
    window.location.assign(href);
  };

  const channelLinks = DOCS_CONFIG_CHANNELS.map((item) => ({
    channel: item,
    href: getDocsConfigChannelSwitchHref(pathname, item),
  })).filter((item): item is { channel: typeof item.channel; href: string } => item.href !== null);

  const versionGroups = useMemo(() => getDocsConfigVersionGroups(channel), [channel]);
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

  const effectiveDate = defaultDate;

  const selectedVersions = useMemo(
    () => versionGroups.find((group) => group.dateKey === effectiveDate)?.versions ?? [],
    [versionGroups, effectiveDate],
  );

  const effectiveCommit =
    channel === "dev"
      ? selectedVersions.some((version) => version.id === versionId)
        ? versionId
        : selectedVersions[0]?.id ?? versionId
      : versionId;

  if (channelLinks.length === 0) {
    return null;
  }

  const dateLabel = locale === "en" ? "Date" : "日期";
  const commitLabel = locale === "en" ? "Commit" : "提交";

  if (!isConfigPath) {
    return null;
  }

  return (
    <div className="docs-config-version-tools">
      <nav
        className="docs-config-channel-switcher"
        aria-label={locale === "en" ? "Configuration channel" : "配置通道"}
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
                value={effectiveDate}
                aria-label={locale === "en" ? "Configuration date group" : "配置日期分组"}
                onChange={(event) => {
                  const nextDate = event.target.value;
                  const targetGroup = versionGroups.find((group) => group.dateKey === nextDate);
                  const targetCommit = targetGroup?.versions[0]?.id;
                  if (!targetCommit) {
                    return;
                  }
                  navigateToVersion(targetCommit);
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
              aria-label={locale === "en" ? "Configuration commit" : "配置提交"}
              onChange={(event) => {
                const nextCommit = event.target.value;
                navigateToVersion(nextCommit);
              }}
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
