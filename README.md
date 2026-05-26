# Qexed 文档

Qexed 文档站源码，域名为 `doc.qexed.com`。
# 警告
> "app\docs\config" 目录使用Qexed的 qexed_config_to_mdx 工具生成的,若需要修改，请在github.com/qexed/qexed项目中修改i18n.yml来更正文案错误，若修改相应页面布局同样的是得修改qexed_config_to_mdx工具
## 技术栈

- Next.js 静态导出
- React
- Bootstrap
- `app/docs` 内静态导入的 MDX 文档

## 开发

```bash
npm install
npm run dev
```

## 构建

```bash
npm run build
```

构建产物输出到 `out/`。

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
