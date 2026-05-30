#!/usr/bin/env node

import { readFileSync, writeFileSync } from "node:fs";

const VERSIONS_PATH = "app/docs/config/versions.json";
const OWNER = process.env.QEXED_REPO_OWNER ?? "qexed";
const REPO = process.env.QEXED_REPO_NAME ?? "Qexed";

async function fetchCommitDate(sha) {
  const url = `https://api.github.com/repos/${OWNER}/${REPO}/commits/${sha}`;
  const res = await fetch(url, {
    headers: {
      "User-Agent": "qexed-website-version-date-updater",
      Accept: "application/vnd.github+json",
      ...(process.env.GITHUB_TOKEN
        ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
        : {}),
    },
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }

  const payload = await res.json();
  const iso = payload?.commit?.committer?.date ?? payload?.commit?.author?.date;
  if (!iso) {
    throw new Error("missing commit date");
  }

  return String(iso).slice(0, 10);
}

async function main() {
  const versions = JSON.parse(readFileSync(VERSIONS_PATH, "utf8"));

  for (const channel of Object.keys(versions)) {
    for (const item of versions[channel]) {
      if (!item.sourceSha) {
        continue;
      }

      try {
        item.sourceDate = await fetchCommitDate(item.sourceSha);
      } catch {
        item.sourceDate = "unknown";
      }
    }
  }

  writeFileSync(VERSIONS_PATH, `${JSON.stringify(versions, null, 2)}\n`, "utf8");
  console.log(`Updated ${VERSIONS_PATH} with sourceDate from ${OWNER}/${REPO}`);
}

await main();
