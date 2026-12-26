# 项目说明

本仓库是 `qexed.qexed.com` 的 Qexed 官方文档站，不再开源，仅供查阅，不开放外部贡献。

- 网站只服务 Qexed 项目。
- 文档内容直接写在 `app/docs/**/*.mdx`，由相邻 `page.tsx` 静态导入，不使用运行时读取或远程拉取。
- Qexed 是 Rust 项目，官网文案和示例应围绕 Rust 与 Minecraft Java Edition 服务端场景。
- 未经用户要求，不执行 Git 提交、推送或分支操作。

## Commit 文档 actor

Qexed（`qexed/Qexed`，分支 `v6`）每次改 `crates/**` 的 commit 会 `repository_dispatch` 到本仓库：

1. **docs-auditor**（`.github/agents/docs-auditor.agent.md`）对照该 SHA 的源码，只补/修中文功能页 `app/docs/<slug>/page.mdx` 和 zh 侧栏。不翻译，不动配置快照/占位符/插件 API 生成树。
2. **docs-translator**（`.github/agents/docs-translator.agent.md`）在审计 PR 改了中文功能页却没带 `en/page.mdx` 时启动，只写英文页和 en 侧栏。

流水线：Qexed `.github/workflows/dispatch-docs-audit.yml` → 本仓 `docs-audit.yml`（开 issue 指派 Copilot）→ 审计 PR → `docs-translate.yml`。

需要：Qexed 仓库 secret `DOC_SITE_DISPATCH_TOKEN`（能向 `qexed/qexed-doc` 发 `repository_dispatch` 并开 issue）；本仓开通 Copilot coding agent。
