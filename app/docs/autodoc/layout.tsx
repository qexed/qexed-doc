import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "AutoDoc 文档系统",
  description: "Qexed AutoDoc：配置注释、默认值补齐与 .secrets 管理。",
};

export default function DocsAutoDocLayout({ children }: { children: ReactNode }) {
  return children;
}
