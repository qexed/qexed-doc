"use client";

import { usePathname } from "next/navigation";
import { getDocsLocale } from "@/lib/docs";
import reports from "@/app/data/docs-verify-preview.json";

type ReproduceReport = {
  ok?: boolean;
  outcome?: string;
  cached?: boolean;
  image?: string;
  verified_at?: string;
  error?: string | null;
  expected_exit_code?: number;
  exit_code?: number;
};

type Props = {
  source: string;
};

const copy = {
  "zh-CN": {
    stale: "文档已过期",
    fail: "原因",
    trigger: "示例或校验清单已变。重新复现：pnpm docs:verify:force 后刷新。",
  },
  en: {
    stale: "Document is stale",
    fail: "Reason",
    trigger: "The example or verify manifest changed. Re-run: pnpm docs:verify:force, then refresh.",
  },
};

export default function DocsVerifyStatus({ source }: Props) {
  const pathname = usePathname() ?? "/docs";
  const locale = getDocsLocale(pathname);
  const text = copy[locale];
  const report = (reports as Record<string, ReproduceReport | undefined>)[source];

  if (!report || report.ok !== false) {
    return null;
  }

  return (
    <aside className="docs-verify-banner is-stale" aria-live="polite">
      <div className="docs-verify-banner-row">
        <strong>{text.stale}</strong>
      </div>
      {report.error && (
        <p className="docs-verify-issue">
          {text.fail}：{report.error}
        </p>
      )}
      <p className="docs-verify-note">{text.trigger}</p>
    </aside>
  );
}
