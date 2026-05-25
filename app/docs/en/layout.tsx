import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Qexed Docs",
  description: "Official English documentation for Qexed.",
};

export default function DocsEnglishLayout({ children }: { children: ReactNode }) {
  return children;
}
