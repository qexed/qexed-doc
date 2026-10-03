"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { PencilSquare } from "react-bootstrap-icons";
import { getDocsSourcePath } from "@/lib/docs";
import { ListGroup, ListGroupItem } from "react-bootstrap";

const REPO = "qexed/qexed-doc";
const EDIT_BASE_URL = "https://github.com/" + REPO + "/edit/main";

type Commit = {
  sha: string;
  html_url: string;
  author: { login: string; avatar_url: string } | null;
  commit: {
    message: string;
    author: { name: string; date: string };
  };
};

function encodePath(path: string): string {
  return path.split("/").map(encodeURIComponent).join("/");
}

export default function EditPageLink() {
  const pathname = usePathname() ?? "/docs";
  const sourcePath = getDocsSourcePath(pathname);
  const [history, setHistory] = useState<Commit[]>([]);

  useEffect(() => {
    let disposed = false;
    const url = "https://api.github.com/repos/" + REPO + "/commits?sha=main&per_page=20&path=" + encodeURIComponent(sourcePath);
    void fetch(url)
      .then((response) => response.ok ? response.json() as Promise<Commit[]> : [])
      .then((value) => {
        if (!disposed) setHistory(Array.isArray(value) ? value : []);
      })
      .catch(() => {
        if (!disposed) setHistory([]);
      });
    return () => {
      disposed = true;
    };
  }, [sourcePath]);

  const latest = history[0];

  return (
    <div className="docs-edit-footer">
      <a href={EDIT_BASE_URL + "/" + encodePath(sourcePath)} target="_blank" rel="noopener noreferrer" className="docs-edit-link">
        <PencilSquare size={16} />
        编辑此页面
      </a>
      {latest && (
        <p className="docs-edit-author"  style={{margin:0}}>
          {latest.author && <img src={latest.author.avatar_url} alt="" style={{margin:0}} />}
          上次编辑：{new Date(latest.commit.author.date).toLocaleString("zh-CN")} · {latest.commit.author.name}
        </p>
      )}
      {history.length > 0 && (
        <details>
          <summary>编辑历史</summary>
          <ul>
            {history.map((item) => (
              <li key={item.sha}>
                {item.author && <img src={item.author.avatar_url} alt=""  style={{margin:0}}/>}
                <a href={item.html_url} target="_blank" rel="noopener noreferrer" style={{margin:0}}>
                  {item.commit.message.split("\n")[0]}
                </a>
                <span> · {item.commit.author.name} · {new Date(item.commit.author.date).toLocaleDateString("zh-CN")}</span>
              </li>
            ))}
          </ul>

        </details>
      )}
    </div>
  );
}
