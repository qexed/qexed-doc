import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Qexed 配置文档",
  description: "Qexed 配置文件静态文档，多语言版本已内置在本地 MDX 中。",
};

export default function ConfigLayout({ children }: { children: ReactNode }) {
  return children;
}
