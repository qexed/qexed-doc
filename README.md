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
