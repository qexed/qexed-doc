import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "AutoDoc文档",
  description: "Qexed内置的AutoDoc文档的作用",
};

export default function DocsInstallLayout({ children }: { children: ReactNode }) {
  return children;
}
