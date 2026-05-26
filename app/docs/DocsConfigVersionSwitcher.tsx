"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CONFIG_DOCS_VERSIONS,
  DOCS_CONFIG_CHANNEL_LABELS,
  DOCS_CONFIG_CHANNELS,
  getDocsConfigChannel,
  getDocsConfigChannelSwitchHref,
  getDocsConfigVersionId,
  getDocsConfigVersionSwitchHref,
  getDocsLocale,
} from "@/lib/docs";

export default function DocsConfigVersionSwitcher() {
  const pathname = usePathname() ?? "/docs";
  const router = useRouter();
  const channel = getDocsConfigChannel(pathname);
  const versionId = getDocsConfigVersionId(pathname);
  const locale = getDocsLocale(pathname);
  const channelLinks = DOCS_CONFIG_CHANNELS.map((item) => ({
    channel: item,
    href: getDocsConfigChannelSwitchHref(pathname, item),
  })).filter((item) => item.href !== null);
  const versions = CONFIG_DOCS_VERSIONS[channel];

  if (channelLinks.length === 0) {
    return null;
  }

  return (
    <div className="docs-config-version-tools">
      <nav
        className="docs-config-channel-switcher"
        aria-label={locale === "en" ? "Configuration channel" : "配置通道"}
      >
        {channelLinks.map(({ channel: item, href }) => (
          <Link
            key={item}
            href={href}
            aria-current={item === channel ? "page" : undefined}
          >
            {DOCS_CONFIG_CHANNEL_LABELS[locale][item]}
          </Link>
        ))}
      </nav>
      {versions.length > 0 && (
        <label className="docs-config-version-select">
          <span>{locale === "en" ? "Version" : "版本"}</span>
          <select
            value={versionId}
            aria-label={locale === "en" ? "Configuration version" : "配置版本"}
            onChange={(event) => {
              const href = getDocsConfigVersionSwitchHref(pathname, event.target.value);
              if (href) {
                router.push(href);
              }
            }}
          >
            {versions.map((version) => (
              <option key={version.id} value={version.id}>
                {version.channel === "stable" ? version.label : version.title}
              </option>
            ))}
          </select>
        </label>
      )}
    </div>
  );
}
