import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const configRoot = path.join(root, "app", "docs", "config");
const stagingRoot = path.join(root, ".config-docs-staging");
const versions = JSON.parse(
  fs.readFileSync(path.join(configRoot, "versions.json"), "utf8"),
);
const channels = ["stable", "beta", "dev"];
const manifest = { kept: {}, moved: [] };

fs.rmSync(stagingRoot, { recursive: true, force: true });
fs.mkdirSync(stagingRoot, { recursive: true });

for (const channel of channels) {
  const versionsForChannel = Array.isArray(versions[channel]) ? versions[channel] : [];
  const channelDir = path.join(configRoot, channel);
  const present = fs.existsSync(channelDir)
    ? fs
        .readdirSync(channelDir, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
    : [];
  const keep =
    versionsForChannel.map((version) => version.id).find((id) => present.includes(id)) ??
    null;

  manifest.kept[channel] = keep;

  for (const name of present) {
    if (name === keep) {
      continue;
    }

    const source = path.join(channelDir, name);
    const destination = path.join(stagingRoot, channel, name);
    fs.cpSync(source, destination, { recursive: true });
    fs.rmSync(source, { recursive: true, force: true });
    manifest.moved.push(`${channel}/${name}`);
  }
}

fs.writeFileSync(
  path.join(stagingRoot, "manifest.json"),
  `${JSON.stringify(manifest, null, 2)}\n`,
);
console.log(
  `Staged ${manifest.moved.length} older config docs versions; building ${JSON.stringify(manifest.kept)}.`,
);
