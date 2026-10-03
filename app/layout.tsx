import type { Metadata } from "next";
import "antd/dist/reset.css";
import "bootstrap/dist/css/bootstrap.min.css";
import "highlight.js/styles/vs2015.css";
import "./globals.css";
import ClientCompatibility from "./components/ClientCompatibility";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

export const metadata: Metadata = {
  metadataBase: new URL("https://doc.qexed.com"),
  title: {
    default: "一个普通的日志-Qexed 官方网站",
    template: "%s | 一个普通的日志-Qexed 官方网站",
  },
  description: "一个普通的日志-Qexed 官方网站，提供基于 Rust 的 Minecraft Java Edition 服务端项目文档。",
  alternates: {
    canonical: "https://doc.qexed.com",
  },
  openGraph: {
    title: "一个普通的日志-Qexed 官方网站",
    description: "基于 Rust 的 Minecraft Java Edition 服务端项目文档。",
    url: "https://doc.qexed.com",
    siteName: "一个普通的日志-Qexed 官方网站",
    locale: "zh_CN",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" data-scroll-behavior="smooth">
      <body>
        <ClientCompatibility>
        <div className="site-shell">
          <Navbar />
          <div className="site-scroll">
            <main>{children}</main>
            <Footer />
          </div>
        </div>
        </ClientCompatibility>
      </body>
    </html>
  );
}
