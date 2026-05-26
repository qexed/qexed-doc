"use client";

import { usePathname } from "next/navigation";
import { PencilSquare } from "react-bootstrap-icons";
import { getDocsSourcePath } from "@/lib/docs";

const EDIT_BASE_URL = "https://github.com/qexed/qexed-doc/edit/main";

function encodePath(path: string): string {
  return path.split("/").map(encodeURIComponent).join("/");
}

export default function EditPageLink() {
  const pathname = usePathname() ?? "/docs";
  const sourcePath = getDocsSourcePath(pathname);

  return (
    <div className="docs-edit-footer">
      <a
        href={`${EDIT_BASE_URL}/${encodePath(sourcePath)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="docs-edit-link"
      >
        <PencilSquare size={16} />
        编辑此页面
      </a>
    </div>
  );
}
