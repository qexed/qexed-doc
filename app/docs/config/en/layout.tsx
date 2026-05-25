import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Qexed Configuration Docs - English",
  description: "Qexed English configuration documentation.",
};

export default function ConfigEnLayout({ children }: { children: ReactNode }) {
  return children;
}
