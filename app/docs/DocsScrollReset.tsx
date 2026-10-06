"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

export default function DocsScrollReset() {
  const pathname = usePathname();

  useEffect(() => {
    const scroller = document.querySelector<HTMLElement>(".site-scroll");
    if (scroller) {
      scroller.scrollTop = 0;
    }
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}
