"use client";
import { isTauri } from "@tauri-apps/api/core";
import { openUrl } from "@tauri-apps/plugin-opener";

type Props = { commit: string };

export default function CommitToGithubHref({ commit }: Props) {
  const url = `https://github.com/qexed/Qexed/tree/${commit}`;

  const handleClick = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!isTauri()) return; // 浏览器里走默认导航
    e.preventDefault();
    try {
      await openUrl(url);
    } catch (err) {
      // 失败兜底：不阻塞用户，退回当前窗口导航
      console.error("openUrl failed", err);
      window.open(url, "_blank");
    }
  };

  return (
    <a href={url} onClick={handleClick} rel="noopener noreferrer" target="_blank">
      {commit}
    </a>
  );
}