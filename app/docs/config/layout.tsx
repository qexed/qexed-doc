import type { Metadata } from "next";
import type { ReactNode } from "react";
import ConfigVersionMatch from "./ConfigVersionMatch";

export const metadata: Metadata = {
  title: "Qexed 配置说明",
  description: "Qexed 配置文件静态文档，支持正式版和测试版。",
};

export default function ConfigLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <ConfigVersionMatch />
      {children}
    </>
  );
}
