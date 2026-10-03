"use client";

import { useEffect, useState, type ReactNode } from "react";
import { clientSupports } from "./ClientCompatibility";

export default function InstallRustClientView({
  children,
  haveRustDisplay = true,
  app = "rust",
}: {
  children: ReactNode;
  haveRustDisplay?: boolean;
  app?: "rust" | "git";
}) {
  const [visible, setVisible] = useState<boolean | null>(null);

  useEffect(() => {
    let disposed = false;
    void import("@tauri-apps/api/core")
      .then(async ({ invoke, isTauri }) => {
        if (!isTauri() || !(await clientSupports())) {
          return false;
        }
        if (haveRustDisplay) {
          return true;
        }
        return !(await invoke<boolean>("app_is_installed", { app }));
      })
      .then((value) => {
        if (!disposed) {
          setVisible(value ?? false);
        }
      })
      .catch(() => {
        if (!disposed) {
          setVisible(false);
        }
      });

    return () => {
      disposed = true;
    };
  }, [app, haveRustDisplay]);

  if (!visible) {
    return <></>;
  }

  return children;
}
