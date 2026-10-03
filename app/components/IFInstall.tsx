"use client";

import { useEffect, useState, type ReactNode } from "react";
import { clientSupports } from "./ClientCompatibility";

export default function IFInstall({
  app,
  children,
}: {
  app: "rust" | "git";
  children: ReactNode;
}) {
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    let disposed = false;
    void import("@tauri-apps/api/core")
      .then(async ({ invoke, isTauri }) => {
        if (!isTauri() || !(await clientSupports())) {
          return false;
        }
        return invoke<boolean>("app_is_installed", { app });
      })
      .then((value) => {
        if (!disposed) {
          setInstalled(value ?? false);
        }
      })
      .catch(() => {
        if (!disposed) {
          setInstalled(false);
        }
      });

    return () => {
      disposed = true;
    };
  }, [app]);

  if (!installed) {
    return null;
  }

  return children;
}
