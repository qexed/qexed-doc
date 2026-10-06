import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const siteRoot = path.resolve(here, "..");
const docsRoot = path.join(siteRoot, "app", "docs");
const outFile = path.join(siteRoot, "app", "data", "docs-verify-preview.json");
const cacheDir = path.join(siteRoot, ".docs-verify-cache");
const workspaceRoot = process.env.QEXED_WORKSPACE
  ?? path.resolve(siteRoot, "..", "qexed-v6");
const force = process.argv.includes("--force") || process.env.DOCS_VERIFY_FORCE === "1";
const skip = process.env.SKIP_DOCS_VERIFY === "1";

function sha256(text) {
  return `sha256:${createHash("sha256").update(text, "utf8").digest("hex")}`;
}

function extractBlockScalar(frontmatter, key) {
  const opener = `${key}: |`;
  let out = "";
  let inBlock = false;
  let blockIndent;
  for (const line of frontmatter.split("\n")) {
    if (!inBlock) {
      if (line.trimEnd() === opener) inBlock = true;
      continue;
    }
    if (line.trim() === "") {
      out += "\n";
      continue;
    }
    const indent = line.length - line.trimStart().length;
    if (blockIndent === undefined) blockIndent = indent;
    else if (indent < blockIndent) break;
    out += `${line.slice(blockIndent)}\n`;
  }
  return inBlock ? out : null;
}

function extractPlainField(frontmatter, key) {
  const prefix = `${key}:`;
  for (const line of frontmatter.split("\n")) {
    if (line.startsWith(prefix)) return line.slice(prefix.length).trim();
  }
  return null;
}

function splitFrontmatter(mdx) {
  const normalized = mdx.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) return null;
  const end = normalized.indexOf("\n---", 4);
  if (end < 0) return null;
  return {
    frontmatter: normalized.slice(4, end),
    body: normalized.slice(end + 4),
  };
}

function firstRustFence(mdx) {
  const marker = "```rust";
  const start = mdx.indexOf(marker);
  if (start < 0) return null;
  const rest = mdx.slice(start + marker.length);
  const nl = rest.indexOf("\n");
  if (nl < 0) return null;
  const end = rest.indexOf("\n```", nl + 1);
  if (end < 0) return null;
  return rest.slice(nl + 1, end);
}

async function collectMdx(dir, out = []) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await collectMdx(full, out);
    else if (entry.name.endsWith(".mdx")) out.push(full);
  }
  return out;
}

function cacheKey(snippet, verifyRaw) {
  return sha256(`${snippet}\n---\n${verifyRaw.trimEnd()}\n`);
}

function sourceKey(absPath) {
  return path.relative(siteRoot, absPath).split(path.sep).join("/");
}

function runReproduce(pageAbs) {
  const args = [
    "run", "-q", "-p", "qexed_doc_verify", "--bin", "qexed-doc-verify", "--",
    "reproduce", "--preview", "--json", "--page", pageAbs,
  ];
  const env = { ...process.env };
  if (!env.DOCKER_CONFIG && process.platform === "win32") {
    env.DOCKER_CONFIG = path.join(process.env.USERPROFILE ?? "", ".docker");
  }
  const result = spawnSync("cargo", args, {
    cwd: workspaceRoot,
    encoding: "utf8",
    env,
    maxBuffer: 4 * 1024 * 1024,
  });
  const stdout = (result.stdout ?? "").trim();
  const stderr = (result.stderr ?? "").trim();
  if (!stdout) {
    return {
      ok: false,
      outcome: "error",
      page: pageAbs,
      error: stderr || `cargo 退出码 ${result.status}`,
      cached: false,
    };
  }
  try {
    return JSON.parse(stdout);
  } catch (err) {
    return {
      ok: false,
      outcome: "error",
      page: pageAbs,
      error: `无法解析复现 JSON: ${err}\n${stdout}\n${stderr}`,
      cached: false,
    };
  }
}

async function readCache(key) {
  try {
    const raw = await readFile(path.join(cacheDir, `${key.replace("sha256:", "")}.json`), "utf8");
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function writeCache(key, report) {
  await mkdir(cacheDir, { recursive: true });
  await writeFile(
    path.join(cacheDir, `${key.replace("sha256:", "")}.json`),
    JSON.stringify(report, null, 2),
  );
}

const reports = {};
if (skip) {
  await mkdir(path.dirname(outFile), { recursive: true });
  await writeFile(outFile, "{}\n");
  console.log("SKIP_DOCS_VERIFY=1：跳过构建预览复现");
  process.exit(0);
}

const pages = (await collectMdx(docsRoot)).sort();
let reproduced = 0;
let cached = 0;
let missing = 0;

for (const abs of pages) {
  const mdx = await readFile(abs, "utf8");
  const split = splitFrontmatter(mdx);
  if (!split) continue;
  const verifyRaw = extractBlockScalar(split.frontmatter, "verify");
  const verifyHash = extractPlainField(split.frontmatter, "verify_hash");
  if (!verifyRaw || !verifyHash) continue;
  const snippet = firstRustFence(mdx);
  if (snippet === null) continue;
  const key = cacheKey(snippet, verifyRaw);
  const source = sourceKey(abs);
  let report = force ? null : await readCache(key);
  if (report) {
    report = { ...report, cached: true, cache_key: key, source };
    cached += 1;
    console.log(`cache  ${source}`);
  } else {
    console.log(`docker ${source}`);
    report = runReproduce(abs);
    report.cached = false;
    report.cache_key = key;
    report.source = source;
    report.verified_at = new Date().toISOString();
    if (report.ok) await writeCache(key, report);
    reproduced += 1;
  }
  reports[source] = report;
}

missing = Object.values(reports).filter((r) => !r.ok).length;
await mkdir(path.dirname(outFile), { recursive: true });
await writeFile(outFile, JSON.stringify(reports, null, 2) + "\n");
console.log(`docs-verify-preview: ${Object.keys(reports).length} 页，复现 ${reproduced}，缓存 ${cached}，失败 ${missing}`);
