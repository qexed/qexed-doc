"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button, Form } from "react-bootstrap";
import versions from "./versions.json";
import { clientSupports } from "@/app/components/ClientCompatibility";

type Version = {
  channel: "stable" | "beta" | "dev";
  id: string;
  sourceSha: string;
  title: string;
};

type RunningQexedInfo = {
  path: string;
  pid: number;
  supported: boolean;
  hash?: string;
  version?: string;
};

type MatchedQexed = RunningQexedInfo & { docs?: Version };

const allVersions = Object.values(versions).flat() as Version[];

function matches(version: Version, hash: string) {
  const value = hash.toLowerCase();
  return version.sourceSha.toLowerCase().startsWith(value) || version.id.toLowerCase().startsWith(value);
}

export default function ConfigVersionMatch() {
  const [desktop, setDesktop] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [items, setItems] = useState<MatchedQexed[]>([]);
  const [selectedPid, setSelectedPid] = useState("");

  useEffect(() => {
    let disposed = false;
    void clientSupports().then((value) => {
      if (!disposed) setDesktop(value);
    });
    return () => {
      disposed = true;
    };
  }, []);

  if (!desktop) return null;

  async function scan() {
    setBusy(true);
    setMessage("");
    try {
      const { invoke } = await import("@tauri-apps/api/core");
      const result = await invoke<RunningQexedInfo[]>("scan_running_qexed");
      const matched = result.map((item) => ({
        ...item,
        docs: item.hash ? allVersions.find((version) => matches(version, item.hash ?? "")) : undefined,
      }));
      setItems(matched);
      const pid = matched[0] ? String(matched[0].pid) : "";
      setSelectedPid(pid);
      window.localStorage.setItem("qexed-selected-pid", pid); window.dispatchEvent(new Event("qexed-process-changed"));
      setMessage(matched.length === 0 ? "没有检测到正在运行的 Qexed。" : "");
    } catch (error) {
      setItems([]);
      setSelectedPid("");
      setMessage(error instanceof Error ? error.message : String(error));
    } finally {
      setBusy(false);
    }
  }

  const selected = items.find((item) => String(item.pid) === selectedPid) ?? items[0];

  return (
    <div className="config-version-match">
      <div className="config-version-match-controls">
        {items.length > 0 && (
          <Form.Select value={selected ? String(selected.pid) : ""} onChange={(event) => { setSelectedPid(event.target.value); window.localStorage.setItem("qexed-selected-pid", event.target.value); window.dispatchEvent(new Event("qexed-process-changed")); }} aria-label="选择 Qexed 进程">
            {items.map((item) => (
              <option key={item.pid} value={item.pid}>PID {item.pid} · {item.version ? "Qexed " + item.version : "版本未知"}</option>
            ))}
          </Form.Select>
        )}
        <Button type="button" variant="dark" disabled={busy} onClick={() => void scan()}>
          {busy ? "扫描中" : items.length > 0 ? "刷新" : "匹配本机 Qexed 文档"}
        </Button>
      </div>
      {message && <p>{message}</p>}
      {selected && (
        <article className="running-qexed">
          <p><strong>路径</strong> {selected.path}</p>
          <p><strong>Hash</strong> {selected.hash ?? "不可用"}</p>
          {selected.docs ? (
            <Link href={"/docs/config/" + selected.docs.channel + "/" + selected.docs.id + "/zh-CN"}>
              打开 PID {selected.pid} 对应的配置文档
            </Link>
          ) : (
            <p>文档站暂无此版本的文档</p>
          )}
        </article>
      )}
    </div>
  );
}
