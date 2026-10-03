import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const configRoot = path.join(root, "app", "docs", "config");
const stagingRoot = path.join(root, ".config-docs-staging");

if (!fs.existsSync(stagingRoot)) {
  console.log("No staged config docs to restore.");
  process.exit(0);
}

const channels = ["stable", "beta", "dev"];
let restored = 0;

for (const channel of channels) {
  const stagedChannel = path.join(stagingRoot, channel);
  if (!fs.existsSync(stagedChannel)) {
    continue;
  }

  for (const entry of fs.readdirSync(stagedChannel, { withFileTypes: true })) {
    if (!entry.isDirectory()) {
      continue;
    }

    const destination = path.join(configRoot, channel, entry.name);
    if (fs.existsSync(destination)) {
      throw new Error(`Refusing to overwrite ${path.relative(root, destination)}`);
    }

    const source = path.join(stagedChannel, entry.name);
    fs.cpSync(source, destination, { recursive: true });
    fs.rmSync(source, { recursive: true, force: true });
    restored += 1;
  }
}

fs.rmSync(stagingRoot, { recursive: true, force: true });
console.log(`Restored ${restored} config docs versions.`);
