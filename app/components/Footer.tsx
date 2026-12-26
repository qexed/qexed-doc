"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { getDocsLocale, getSiteHomeHref } from "@/lib/docs";

export default function Footer() {
  const pathname = usePathname() ?? "/docs";
  const locale = getDocsLocale(pathname);
  const siteHomeHref = getSiteHomeHref(locale);

  return (
    <footer className="site-footer mt-auto">
      <div className="container d-flex flex-column gap-3">
        <div className="d-flex flex-column flex-lg-row justify-content-between gap-3">
          <div>
            <strong>{locale === "en" ? "一个普通的日志-Qexed Official Site" : "一个普通的日志-Qexed 官方网站"}</strong>
            <div className="text-secondary small mt-1">
              {locale === "en"
                ? "Official documentation for the Rust-based Minecraft Java Edition server project."
                : "基于 Rust 的 Minecraft Java Edition 服务端项目文档。"}
            </div>
          </div>
          <div className="d-flex flex-wrap align-items-center gap-3 small">
            <Link href={locale === "en" ? "/docs/en" : "/docs"} className="text-reset text-decoration-none">
              {locale === "en" ? "Docs" : "文档"}
            </Link>
            <a
              href="https://github.com/qexed/Qexed"
              target="_blank"
              rel="noopener noreferrer"
              className="text-reset text-decoration-none"
            >
              GitHub
            </a>
            <span className="text-secondary">
              © 2025-{new Date().getFullYear()} Qexed · {locale === "en" ? "Documentation for reference only" : "文档内容仅供查阅"}
            </span>
          </div>
        </div>
        <div className="site-beian">
          <Link href={siteHomeHref}>{locale === "en" ? "Home" : "首页"}</Link>
          <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">
            苏ICP备2026006589号-1
          </a>
          <a
            href="https://beian.mps.gov.cn/#/query/webSearch?code=32070502011302"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Image src="/image/gonganbeianico.png" alt="" width={16} height={16} />
            苏公网安备32070502011302号
          </a>
        </div>
      </div>
    </footer>
  );
}
