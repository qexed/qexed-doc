"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export const REQUIRED_CLIENT_CAPABILITY = 1;

const CompatibilityContext = createContext(true);

export function useClientCompatible() {
  return useContext(CompatibilityContext);
}

export async function clientSupports(required = REQUIRED_CLIENT_CAPABILITY) {
  const { invoke, isTauri } = await import("@tauri-apps/api/core");
  if (!isTauri()) {
    return false;
  }
  try {
    return (await invoke<number>("client_capability")) >= required;
  } catch {
    return false;
  }
}

export default function ClientCompatibility({ children }: { children: ReactNode }) {
  const [compatible, setCompatible] = useState(true);

  useEffect(() => {
    let disposed = false;
    void import("@tauri-apps/api/core")
      .then(async ({ isTauri }) => (isTauri() ? clientSupports() : true))
      .then((value) => {
        if (!disposed) {
          setCompatible(value);
        }
      })
      .catch(() => {
        if (!disposed) {
          setCompatible(true);
        }
      });

    return () => {
      disposed = true;
    };
  }, []);

  return (
    <CompatibilityContext.Provider value={compatible}>
      {!compatible && (
        <div className="client-update-banner" role="status">
          当前文档客户端版本过低，不支持本页的新功能。请下载并安装最新版 Qexed 文档客户端。
        </div>
      )}
      {children}
    </CompatibilityContext.Provider>
  );
}
