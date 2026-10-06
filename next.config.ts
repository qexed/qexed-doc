import createMDX from "@next/mdx";
import remarkFrontmatter from "remark-frontmatter";
import remarkGfm from "remark-gfm";
import remarkDocsVerify from "./lib/remark-docs-verify.mjs";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  pageExtensions: ["ts", "tsx", "mdx"],
  typescript: {
    ignoreBuildErrors: true,
  },
};

// MDX 选项：走 JS 管线（@next/mdx + remark）。
// - remark-frontmatter：剥离 YAML frontmatter 中的 verify 清单（不渲染）。
// - remark-gfm：表格等 GFM。
// - remarkDocsVerify：把构建预览复现结果条注入有清单的页面。
// 复现本身在 next 之前由 scripts/docs-verify-preview.mjs 跑 docker；
// 缓存键只有示例代码 + verify 清单，改 MDX 说明文字不重跑。
const withMDX = createMDX({
  options: {
    remarkPlugins: [
      [remarkFrontmatter, { type: "yaml", marker: "-" }],
      remarkGfm,
      remarkDocsVerify,
    ],
  },
});

export default withMDX(nextConfig);
