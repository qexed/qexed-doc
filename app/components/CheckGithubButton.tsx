"use client";

import { useState } from "react";
import { Button } from "react-bootstrap";

export default function CheckGithubButton({
  text = "检测 GitHub",
  checkingText = "检测中",
  successText = "GitHub 可访问，耗时 {} ms",
  errorText = "GitHub 无法访问：{}",
}: {
  text?: string;
  checkingText?: string;
  successText?: string;
  errorText?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function check() {
    setBusy(true);
    setMessage(checkingText);
    const started = performance.now();
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 10000);

    try {
      const response = await fetch("https://github.com", {
        method: "GET",
        mode: "no-cors",
        cache: "no-store",
        signal: controller.signal,
      });
      if (!response.ok && response.type !== "opaque") {
        throw new Error("HTTP " + response.status);
      }
      setMessage(successText.replace("{}", String(Math.round(performance.now() - started))));
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      setMessage(errorText.replace("{}", reason));
    } finally {
      window.clearTimeout(timeout);
      setBusy(false);
    }
  }

  return (
    <div className="install-rust-action">
      <Button type="button" variant="dark" disabled={busy} onClick={() => void check()}>
        {busy ? checkingText : text}
      </Button>
      {message && <p>{message}</p>}
    </div>
  );
}
