"use client";

import { useEffect, useState } from "react";
import { Button, ProgressBar } from "react-bootstrap";

type InstallText = {
  text?: string;
  downloadText?: string;
  bar?: string;
  downloadFinishText?: string;
  downloadErrorText?: string;
  runBeginText?: string;
  runText?: string;
  runFinishText?: string;
  runningText?: string;
  haveRustText?: string;
  force?: boolean;
  app?: "rust" | "git";
};

type Progress = {
  received: number;
  total: number | null;
};

const defaults: Required<InstallText> = {
  text: "安装",
  downloadText: "下载中",
  bar: "{}/{}",
  downloadFinishText: "下载完成",
  downloadErrorText: "下载失败,原有:{}",
  runBeginText: "准备启动",
  runText: "启动中",
  runFinishText: "启动安装程序完成",
  runningText: "安装程序正在运行中",
  haveRustText: "系统已安装,无需重复下载",
  force: false,
  app: "rust",
};

function fill(template: string, ...values: Array<string | number>) {
  return values.reduce<string>((result, value) => result.replace("{}", String(value)), template);
}

function bytes(value: number) {
  if (value < 1024 * 1024) {
    return `${Math.max(1, Math.round(value / 1024))} KB`;
  }
  return `${(value / 1024 / 1024).toFixed(1)} MB`;
}

export default function InstallRustButton(props: InstallText) {
  const text = { ...defaults, ...props };
  const [desktop, setDesktop] = useState(false);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [label, setLabel] = useState(text.text);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let disposed = false;
    void import("@tauri-apps/api/core")
      .then(async ({ invoke, isTauri }) => {
        if (!isTauri()) {
          return false;
        }
        if (!disposed) {
          setDesktop(true);
        }
        return invoke<boolean>("rust_install_running");
      })
      .then(async (running) => {
        if (disposed || !running) {
          return;
        }
        const { invoke } = await import("@tauri-apps/api/core");
        const { listen } = await import("@tauri-apps/api/event");
        const current = await invoke<Progress | null>("rust_install_progress");
        if (!disposed) {
          setBusy(true);
          setLabel(text.downloadText);
          setProgress(current ?? { received: 0, total: null });
          setMessage("");
        }
        const unlisten = await listen<Progress>("rust-install-progress", (event) => {
          if (!disposed) {
            setProgress(event.payload);
          }
        });
        if (disposed) {
          unlisten();
        }
      })
      .catch(() => {
        if (!disposed) {
          setDesktop(false);
        }
      })
      .finally(() => {
        if (!disposed) {
          setReady(true);
        }
      });

    return () => {
      disposed = true;
    };
  }, []);

  useEffect(() => {
    setLabel(text.text);
  }, [text.text]);

  if (!desktop) {
    return null;
  }

  async function installOnWindows() {
    setBusy(true);
    setMessage("");
    setProgress({ received: 0, total: null });
    setLabel(text.downloadText);
    let unlisten = () => {};

    try {
      const { invoke } = await import("@tauri-apps/api/core");
      const { listen } = await import("@tauri-apps/api/event");
      unlisten = await listen<Progress>("rust-install-progress", (event) => {
        setProgress(event.payload);
      });
      setLabel(text.downloadFinishText);
      setLabel(text.runBeginText);
      setLabel(text.runText);
      setMessage(text.runningText);
      await invoke(text.app === "git" ? "install_git" : "install_rust", { force: props.force === true });
      setLabel(text.runFinishText);
      setMessage("");
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      if (reason.includes("already-installed")) {
        setLabel(text.haveRustText);
        setProgress(null);
        setMessage("");
      } else {
        setLabel(text.downloadErrorText.replace("{}", reason));
      }
    } finally {
      unlisten();
      setBusy(false);
    }
  }

  return (
    <div className="install-rust-action">
      <Button type="button" variant="dark" disabled={!ready || busy} onClick={() => void installOnWindows()}>
        {label}
      </Button>
      {progress && (
        <div className="install-rust-progress">
          <ProgressBar
            now={progress.total ? Math.min(100, (progress.received / progress.total) * 100) : 100}
            animated={!progress.total || progress.received < progress.total}
            variant="dark"
            label={fill(text.bar, bytes(progress.received), progress.total ? bytes(progress.total) : "未知")}
          />
        </div>
      )}
      {message && <p>{message}</p>}
    </div>
  );
}