import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Qexed 配置文档 - 简体中文",
  description: "Qexed 简体中文配置文档。",
};

export default function ConfigZhLayout({ children }: { children: ReactNode }) {
  return children;
}
