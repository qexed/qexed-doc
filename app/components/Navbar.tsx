"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  getDocsConfigHref,
  getDocsHomeHref,
  getDocsInstallHref,
  getDocsLocale,
  getSiteHomeHref,
  getSiteLocalizedHref,
} from "@/lib/docs";
import {
  Container,
  Nav,
  Navbar as BootstrapNavbar,
  NavbarBrand,
  NavbarCollapse,
  NavbarToggle,
  NavLink,
} from "react-bootstrap";

export default function Navbar() {
  const pathname = usePathname() ?? "/docs";
  const locale = getDocsLocale(pathname);
  const docsHref = getDocsHomeHref(locale);
  const installHref = getDocsInstallHref(locale);
  const configHref = getDocsConfigHref(locale);
  const siteHomeHref = getSiteHomeHref(locale);
  const alternateLocale = locale === "en" ? "zh-CN" : "en";
  const alternateHref = getSiteLocalizedHref(pathname, alternateLocale);

  return (
    <BootstrapNavbar bg="white" variant="light" expand="lg" sticky="top" className="site-nav border-bottom">
      <Container>
        <NavbarBrand as={Link} href={siteHomeHref} className="brand-link fw-semibold">
          <Image src="/image/qexed-logo.png" alt="Qexed Logo" width={32} height={32} priority />
          {locale === "en" ? "Qexed Official Site" : "Qexed 官方网站"}
        </NavbarBrand>
        <NavbarToggle aria-controls="site-navbar" />
        <NavbarCollapse id="site-navbar">
          <Nav className="ms-auto">
            <NavLink as={Link} href={siteHomeHref}>
              {locale === "en" ? "Home" : "首页"}
            </NavLink>
            <NavLink as={Link} href={docsHref}>
              {locale === "en" ? "Docs" : "文档"}
            </NavLink>
            <NavLink as={Link} href={configHref}>
              {locale === "en" ? "Configuration" : "配置"}
            </NavLink>
            <NavLink as={Link} href={installHref}>
              {locale === "en" ? "Install" : "安装"}
            </NavLink>
            <NavLink href="https://github.com/qexed/Qexed" target="_blank" rel="noopener noreferrer">
              GitHub
            </NavLink>
            {alternateHref && (
              <NavLink as={Link} href={alternateHref}>
                {locale === "en" ? "简体中文" : "English"}
              </NavLink>
            )}
          </Nav>
        </NavbarCollapse>
      </Container>
    </BootstrapNavbar>
  );
}
