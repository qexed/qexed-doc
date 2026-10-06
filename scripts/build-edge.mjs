import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// EdgeOne Pages 构建环境没有 Rust/Docker：跳过示例复现（verify 走 qexed 仓库的 docs-verify CI）。
const env = { ...process.env, SKIP_DOCS_VERIFY: "1" };

const steps = [
  // skip 分支只写一份空的 docs-verify-preview.json，保证 next build 的静态 import 有文件可用
  ["node", ["scripts/docs-verify-preview.mjs"]],
  ["node", ["scripts/stage-config-docs.mjs"]],
  ["npx", ["next", "build", "--webpack"]],
  ["node", ["scripts/restore-config-docs.mjs"]],
  ["node", ["scripts/merge-frozen-config-docs.mjs"]],
];

for (const [cmd, args] of steps) {
  console.log(`> ${cmd} ${args.join(" ")}`);
  const result = spawnSync(cmd, args, { stdio: "inherit", cwd: root, env, shell: process.platform === "win32" });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}
