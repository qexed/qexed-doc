import path from "node:path";

function extractBlockScalar(frontmatter, key) {
  const opener = `${key}: |`;
  let out = "";
  let inBlock = false;
  let blockIndent;
  for (const line of frontmatter.split("\n")) {
    if (!inBlock) {
      if (line.trimEnd() === opener) inBlock = true;
      continue;
    }
    if (line.trim() === "") {
      out += "\n";
      continue;
    }
    const indent = line.length - line.trimStart().length;
    if (blockIndent === undefined) blockIndent = indent;
    else if (indent < blockIndent) break;
    out += `${line.slice(blockIndent)}\n`;
  }
  return inBlock ? out : null;
}

function extractPlainField(frontmatter, key) {
  const prefix = `${key}:`;
  for (const line of frontmatter.split("\n")) {
    if (line.startsWith(prefix)) return line.slice(prefix.length).trim();
  }
  return null;
}

function sourceFromFile(file) {
  const abs = file.path || file.history?.[0];
  if (!abs) return null;
  const siteRoot = process.cwd();
  return path.relative(siteRoot, abs).split(path.sep).join("/");
}

export default function remarkDocsVerify() {
  return (tree, file) => {
    const yaml = tree.children.find((node) => node.type === "yaml");
    if (!yaml || typeof yaml.value !== "string") return;
    if (!extractBlockScalar(yaml.value, "verify") || !extractPlainField(yaml.value, "verify_hash")) {
      return;
    }
    if (tree.children.some((node) => node.type === "mdxJsxFlowElement" && node.name === "DocsVerifyStatus")) {
      return;
    }
    const source = sourceFromFile(file);
    if (!source) return;
    tree.children.unshift({
      type: "mdxJsxFlowElement",
      name: "DocsVerifyStatus",
      attributes: [
        {
          type: "mdxJsxAttribute",
          name: "source",
          value: source,
        },
      ],
      children: [],
    });
  };
}
