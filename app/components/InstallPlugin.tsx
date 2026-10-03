"use client";

import { useEffect, useState } from "react";
import { Button, Form } from "react-bootstrap";
import { clientSupports } from "./ClientCompatibility";

type RunningQexedInfo = {
  path: string;
  pid: number;
  pluginsPath: string;
  supported: boolean;
};

export default function InstallPlugin({
  chooseProcessText = "扫描运行中的 Qexed",
  chooseDirectoryText = "选择插件文件夹",
  uploadText = "保存插件",
  uploadingText = "保存中",
  successText = "已保存到 {}",
  errorText = "保存失败：{}",
}: {
  chooseProcessText?: string;
  chooseDirectoryText?: string;
  uploadText?: string;
  uploadingText?: string;
  successText?: string;
  errorText?: string;
}) {
  const [desktop, setDesktop] = useState(false);
  const [processes, setProcesses] = useState<RunningQexedInfo[]>([]);
  const [directory, setDirectory] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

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
      setProcesses(result.filter((item) => item.supported));
      if (!result.some((item) => item.supported)) setMessage("没有可读取启动参数的 Qexed 进程。");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : String(error));
    } finally {
      setBusy(false);
    }
  }

  async function chooseDirectory() {
    const { open } = await import("@tauri-apps/plugin-dialog");
    const selected = await open({ directory: true, multiple: false });
    if (typeof selected === "string") {
      setDirectory(selected);
      setMessage("");
    }
  }

  async function save() {
    if (!directory || !file) {
      setMessage("请先选择目标文件夹和 .wasm 插件。");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const { invoke } = await import("@tauri-apps/api/core");
      const saved = await invoke<string>("install_plugin", {
        directory,
        fileName: file.name,
        data: Array.from(new Uint8Array(await file.arrayBuffer())),
      });
      setMessage(successText.replace("{}", saved));
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      setMessage(errorText.replace("{}", reason));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="install-rust-action">
      <div className="install-rust-platforms">
        <Button type="button" variant="outline-dark" disabled={busy} onClick={() => void scan()}>{chooseProcessText}</Button>
        <Button type="button" variant="outline-dark" disabled={busy} onClick={() => void chooseDirectory()}>{chooseDirectoryText}</Button>
      </div>
      {processes.length > 0 && (
        <Form.Select value={directory} onChange={(event) => setDirectory(event.target.value)}>
          <option value="">选择 Qexed 进程</option>
          {processes.map((item) => (
            <option key={item.pid} value={item.pluginsPath}>PID {item.pid} · {item.pluginsPath}</option>
          ))}
        </Form.Select>
      )}
      <Form.Control type="file" accept=".wasm,application/wasm" onChange={(event) => setFile(event.target.files?.[0] ?? null)} />
      <Button type="button" variant="dark" disabled={busy} onClick={() => void save()}>{busy ? uploadingText : uploadText}</Button>
      {directory && <p>目标：{directory}</p>}
      {message && <p>{message}</p>}
    </div>
  );
}
