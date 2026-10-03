"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Button } from "react-bootstrap";
import { clientSupports } from "./ClientCompatibility";

type Command = {
  program: string;
  args: string[];
};

function parseCommands(source: string): Command[] {
  return source
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"))
    .flatMap((line) => {
      if (/^set-location\b/i.test(line)) {
        return [];
      }
      const matches = line.match(/"([^"]*)"|'([^']*)'|(\S+)/g) ?? [];
      const parts = matches.map((part) => part.replace(/^['"]|['"]$/g, ""));
      const [program, ...args] = parts;
      if (!program || !["git", "cargo", "rustup"].includes(program.toLowerCase())) {
        throw new Error("仅允许执行 git、cargo、rustup");
      }
      return [{ program, args }];
    });
}

export default function RunCommands({
  children,
  label = "在本地运行",
}: {
  children: ReactNode;
  label?: string;
}) {
  const [desktop, setDesktop] = useState(false);
  const [directory, setDirectory] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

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
    return <pre><code className="language-powershell">{children}</code></pre>;
  }

  async function chooseDirectory() {
    const { open } = await import("@tauri-apps/plugin-dialog");
    const selected = await open({ directory: true, multiple: false });
    if (typeof selected === "string") {
      setDirectory(selected);
      setMessage("");
    }
  }

  async function run() {
    setBusy(true);
    setMessage("");
    try {
      if (!directory) {
        throw new Error("请先选择运行目录");
      }
      const commands = parseCommands(String(children));
      const { invoke } = await import("@tauri-apps/api/core");
      await invoke("run_doc_commands", { cwd: directory, commands });
      setMessage("已打开终端并开始执行。");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : String(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="run-commands">
      <pre><code className="language-powershell">{children}</code></pre>
      <div className="install-rust-action">
        <Button type="button" variant="outline-dark" onClick={() => void chooseDirectory()}>
          {directory ? "重新选择目录" : "选择运行目录"}
        </Button>
        <Button type="button" variant="dark" disabled={busy} onClick={() => void run()}>
          {label}
        </Button>
        {directory && <p>目录：{directory}</p>}
        {message && <p>{message}</p>}
      </div>
    </div>
  );
}
