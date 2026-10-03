"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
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

type WindowControlsApi = {
  minimize: () => Promise<void>;
  toggleMaximize: () => Promise<void>;
  close: () => Promise<void>;
  startDragging: () => Promise<void>;
  onResized: (handler: () => void) => Promise<() => void>;
  isMaximized: () => Promise<boolean>;
};

export default function Navbar() {
  const pathname = usePathname() ?? "/docs";
  const router = useRouter();
  const locale = getDocsLocale(pathname);
  const docsHref = getDocsHomeHref(locale);
  const installHref = getDocsInstallHref(locale);
  const configHref = getDocsConfigHref(locale);
  const siteHomeHref = getSiteHomeHref(locale);
  const alternateLocale = locale === "en" ? "zh-CN" : "en";
  const alternateHref = getSiteLocalizedHref(pathname, alternateLocale);
  const [controls, setControls] = useState<WindowControlsApi | null>(null);
  const [maximized, setMaximized] = useState(false);

  useEffect(() => {
    let disposed = false;
    let unlisten = () => { };

    void import("@tauri-apps/api/core")
      .then(async ({ isTauri }) => {
        if (!isTauri() || disposed) {
          return null;
        }

        const { getCurrentWindow } = await import("@tauri-apps/api/window");
        const current = getCurrentWindow();
        const api = {
          minimize: () => current.minimize(),
          toggleMaximize: () => current.toggleMaximize(),
          close: () => current.close(),
          startDragging: () => current.startDragging(),
          onResized: (handler: () => void) => current.onResized(handler),
          isMaximized: () => current.isMaximized(),
        };
        setControls(api);
        return Promise.all([
          api.isMaximized(),
          api.onResized(() => {
            void api.isMaximized().then((value) => {
              if (!disposed) {
                setMaximized(value);
              }
            });
          }),
        ]);
      })
      .then((result) => {
        if (!result || disposed) {
          result?.[1]?.();
          return;
        }
        setMaximized(result[0]);
        unlisten = result[1];
        if (pathname === "/" || pathname === "/en") {
          router.replace(pathname === "/en" ? "/docs/en" : "/docs");
        }
      })
      .catch(() => {
        if (!disposed) {
          setControls(null);
        }
      });

    return () => {
      disposed = true;
      unlisten();
    };
  }, [pathname, router]);

  return (
    <header className="site-header">

      <BootstrapNavbar
        bg="white"
        variant="light"
        expand="lg"
        className="site-nav border-bottom"
        onMouseDown={(event) => {
          const target = event.target as HTMLElement;
          if (!controls || event.button !== 0 || target.closest("a, button")) {
            return;
          }
          event.preventDefault();
          void controls.startDragging();
        }}
      >
        <Container>
          <NavbarBrand as={Link} href={controls ? docsHref : siteHomeHref} className="brand-link fw-semibold">
            <Image src="/image/qexed-logo.png" alt="Qexed Logo" width={32} height={32} priority />
            {controls
              ? locale === "en" ? "Qexed Docs" : "Qexed 文档"
              : locale === "en" ? "Qexed Official Site" : "Qexed 官方网站"}
          </NavbarBrand>
          <NavbarToggle aria-controls="site-navbar" />
          <NavbarCollapse id="site-navbar">
            <Nav className="ms-auto">
              <NavLink as={Link} href={controls ? docsHref : siteHomeHref}>
                {locale === "en" ? "Home" : "首页"}
              </NavLink>
              {!controls && (
                <NavLink as={Link} href={docsHref}>
                  {locale === "en" ? "Docs" : "文档"}
                </NavLink>
              )}
              <NavLink as={Link} href={configHref}>
                {locale === "en" ? "Configuration" : "配置"}
              </NavLink>
              <NavLink as={Link} href={installHref}>
                {locale === "en" ? "Install" : "安装"}
              </NavLink>
              <NavLink href="https://github.com/qexed/Qexed" target="_blank" rel="noopener noreferrer">
                GitHub
              </NavLink>
              {(!controls && alternateHref) && (
                <NavLink as={Link} href={alternateHref}>
                  {locale === "en" ? "简体中文" : "English"}
                </NavLink>
              )}

            </Nav>

          </NavbarCollapse>
        </Container>
        {controls && (
          <div className="window-controls" aria-label="窗口控制">
            <button type="button" aria-label="最小化" onClick={() => void controls.minimize()}>
              <svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1 5h8" /></svg>
            </button>
            <button type="button" aria-label={maximized ? "还原" : "最大化"} onClick={() => void controls.toggleMaximize()}>
              {maximized ? (
                <svg viewBox="0 0 10 10" aria-hidden="true">
                  <path d="M3 2h5v5" />
                  <path d="M2 3h5v5H2z" />
                </svg>
              ) : (
                <svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2 2h6v6H2z" /></svg>
              )}
            </button>
            <button type="button" className="window-close" aria-label="关闭" onClick={() => void controls.close()}>
              <svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2 2l6 6M8 2L2 8" /></svg>
            </button>
          </div>
        )}
      </BootstrapNavbar>
    </header>
  );
}
