"use client";

import { useEffect, useState } from "react";
import { Button } from "react-bootstrap";
import { clientSupports } from "./ClientCompatibility";

type QexedArgField = {
  name: string;
  kind: string;
  description: string;
  optional: boolean;
  defaultValue?: string | null;
};

type RunningQexedInfo = {
  path: string;
  pid: number;
  supported: boolean;
  hash?: string;
  version?: string;
  buildDate?: string;
  args?: QexedArgField[];
};

export default function RunningQexed() {
  const [desktop, setDesktop] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [items, setItems] = useState<RunningQexedInfo[]>([]);

  useEffect(() => {
    let disposed = false;
    void clientSupports().then((value) => {
      if (!disposed) setDesktop(value);
    });
    return () => {
      disposed = true;
    };
  }, []);

  if (!desktop) {
    return null;
  }

  async function scan() {
    setBusy(true);
    setMessage("");
    try {
      const { invoke } = await import("@tauri-apps/api/core");
      const result = await invoke<RunningQexedInfo[]>("scan_running_qexed");
      setItems(result);
      if (result.length === 0) {
        setMessage("没有检测到正在运行的 Qexed。");
      }
    } catch (error) {
      setItems([]);
      setMessage(error instanceof Error ? error.message : String(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="install-rust-action">
      <Button type="button" variant="dark" disabled={busy} onClick={() => void scan()}>
        {busy ? "扫描中" : "扫描运行中的 Qexed"}
      </Button>
      {message && <p>{message}</p>}
      {items.map((item) => (
        <article key={item.pid + item.path} className="running-qexed">
          <p><strong>路径</strong> {item.path}</p>
          <p><strong>PID</strong> {item.pid}</p>
          {item.supported ? (
            <>
              <p><strong>版本</strong> {item.version}</p>
              <p><strong>Hash</strong> {item.hash}</p>
              <p><strong>构建日期</strong> {item.buildDate}</p>
              {!!item.args?.length && (
                <ul>
                  {item.args.map((arg) => (
                    <li key={arg.name}>
                      <code>--{arg.name}</code> ({arg.kind}{arg.optional ? ", 可选" : ""})
                      {arg.defaultValue ? "，默认 " + arg.defaultValue : ""}：{arg.description}
                    </li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <p>不是 Qexed，或当前版本不支持 --doc-api-version。</p>
          )}
        </article>
      ))}
    </div>
  );
}
