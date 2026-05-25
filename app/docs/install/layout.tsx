import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "安装与构建",
  description: "Qexed 安装与构建说明。",
};

export default function DocsInstallLayout({ children }: { children: ReactNode }) {
  return children;
}
