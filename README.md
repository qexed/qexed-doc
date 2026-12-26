# Qexed 文档

Qexed 官方文档站，域名为 `doc.qexed.com`。站点是 Next.js 静态导出；Tauri 桌面客户端不打包页面，只加载一个地址：

| 模式 | 加载地址 |
| --- | --- |
| `pnpm tauri dev`（debug） | http://127.0.0.1:8080 |
| `pnpm tauri build`（正式） | https://doc.qexed.com |

# 警告

> `app/docs/config` 目录使用 Qexed 的 `qexed_config_to_mdx` 工具生成。若需要修改文案，请在 github.com/qexed/qexed 项目中修改 i18n.yml；若修改页面布局，同样需要修改 `qexed_config_to_mdx` 工具。

## 技术栈

- Next.js 静态导出
- React
- Bootstrap
- `app/docs` 内静态导入的 MDX 文档
- Tauri 桌面壳

## 开发

```bash
pnpm install
pnpm dev
```

开发服务器监听 `127.0.0.1:8080`。

## 构建

```bash
pnpm build
```

构建产物输出到 `out/`。

## 桌面客户端

```bash
pnpm tauri dev
pnpm tauri build
```

## 自动更新配置文档

`qexed/qexed` 更新后可通过 `repository_dispatch` 触发本仓库的
`Update Qexed config docs` workflow。触发 payload 需要包含文档通道：

- `stable`：正式版配置文档，按 tag 写入 `app/docs/config/stable/<tag>`
- `beta`：测试版配置文档，按 commit 写入 `app/docs/config/beta/<short-sha>`
- `dev`：开发版配置文档，按 commit 写入 `app/docs/config/dev/<short-sha>`

开发版示例：

```bash
gh api repos/qexed/qexed-doc/dispatches \
  --method POST \
  --field event_type=qexed-updated \
  --field "client_payload[repository]=${GITHUB_REPOSITORY}" \
  --field "client_payload[ref]=${GITHUB_REF_NAME}" \
  --field "client_payload[sha]=${GITHUB_SHA}" \
  --field "client_payload[channel]=dev"
```

测试版示例：

```bash
gh api repos/qexed/qexed-doc/dispatches \
  --method POST \
  --field event_type=qexed-updated \
  --field "client_payload[repository]=${GITHUB_REPOSITORY}" \
  --field "client_payload[ref]=${GITHUB_REF_NAME}" \
  --field "client_payload[sha]=${GITHUB_SHA}" \
  --field "client_payload[channel]=beta"
```

正式版示例：

```bash
gh api repos/qexed/qexed-doc/dispatches \
  --method POST \
  --field event_type=qexed-updated \
  --field "client_payload[repository]=${GITHUB_REPOSITORY}" \
  --field "client_payload[ref]=${GITHUB_REF_NAME}" \
  --field "client_payload[sha]=${GITHUB_SHA}" \
  --field "client_payload[channel]=stable"
```

## 版权与查阅范围

本文档站内容版权归 Qexed 所有，仅供查阅。文档站不再开源，不开放外部贡献（Fork / Pull Request）及面向外部社区的 reuse；任何复制、修改或再分发须以根目录 `LICENSE` 条款或 Qexed 另行书面授权为准。
