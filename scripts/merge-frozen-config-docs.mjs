import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const outDir = path.join(root, "out");
const configRoot = path.join(root, "app", "docs", "config");
const versions = JSON.parse(
  fs.readFileSync(path.join(configRoot, "versions.json"), "utf8"),
);
const sourceOut = process.env.PREVIOUS_DOCS_OUT;

if (!sourceOut) {
  console.log("PREVIOUS_DOCS_OUT is not set; older config docs were not merged.");
  process.exit(0);
}

const sourceRoot = path.resolve(sourceOut);
if (!fs.existsSync(path.join(sourceRoot, "docs", "config"))) {
  throw new Error(`Previous docs export has no docs/config directory: ${sourceRoot}`);
}

const channels = ["stable", "beta", "dev"];
const frozenIds = new Set(
  channels.flatMap((channel) =>
    (Array.isArray(versions[channel]) ? versions[channel] : [])
      .slice(1)
      .map((version) => version.id),
  ),
);

function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const source = path.join(from, entry.name);
    const destination = path.join(to, entry.name);
    if (entry.isDirectory()) {
      copyDir(source, destination);
    } else if (entry.isFile() && path.extname(entry.name) === ".html") {
      fs.copyFileSync(source, destination);
    }
  }
}

let merged = 0;
for (const channel of channels) {
  const sourceChannel = path.join(sourceRoot, "docs", "config", channel);
  if (!fs.existsSync(sourceChannel)) {
    continue;
  }

  for (const entry of fs.readdirSync(sourceChannel, { withFileTypes: true })) {
    if (!entry.isDirectory() || !frozenIds.has(entry.name)) {
      continue;
    }
    copyDir(
      path.join(sourceChannel, entry.name),
      path.join(outDir, "docs", "config", channel, entry.name),
    );
    merged += 1;
  }
}

const referencedAssets = new Set();
function collectRefs(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectRefs(fullPath);
      continue;
    }
    if (!entry.isFile() || path.extname(entry.name) !== ".html") {
      continue;
    }
    const html = fs.readFileSync(fullPath, "utf8");
    for (const match of html.matchAll(/\/_next\/[^"'\s)]+/g)) {
      referencedAssets.add(match[0].replace(/\\$/, ""));
    }
  }
}

for (const channel of channels) {
  const dir = path.join(outDir, "docs", "config", channel);
  if (fs.existsSync(dir)) {
    collectRefs(dir);
  }
}

let copiedAssets = 0;
for (const asset of referencedAssets) {
  const relativePath = asset.replace(/^\//, "");
  const destination = path.join(outDir, relativePath);
  if (fs.existsSync(destination)) {
    continue;
  }
  const source = path.join(sourceRoot, relativePath);
  if (!fs.existsSync(source)) {
    throw new Error(`Frozen config page references missing asset ${asset}`);
  }
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.copyFileSync(source, destination);
  copiedAssets += 1;
}

console.log(`Merged ${merged} frozen config docs versions and ${copiedAssets} assets.`);
