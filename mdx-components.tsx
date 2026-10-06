import { Children, isValidElement, type HTMLAttributes, type ReactElement, type ReactNode } from "react";
import type { MDXComponents } from "mdx/types";
import hljs from "highlight.js/lib/core";
import bash from "highlight.js/lib/languages/bash";
import ini from "highlight.js/lib/languages/ini";
import javascript from "highlight.js/lib/languages/javascript";
import json from "highlight.js/lib/languages/json";
import powershell from "highlight.js/lib/languages/powershell";
import rust from "highlight.js/lib/languages/rust";
import shell from "highlight.js/lib/languages/shell";
import typescript from "highlight.js/lib/languages/typescript";
import xml from "highlight.js/lib/languages/xml";
import yaml from "highlight.js/lib/languages/yaml";
import { MdxAntdTable } from "./app/components/MdxAntdTable";
import DocsVerifyStatus from "./app/docs/DocsVerifyStatus";

hljs.registerLanguage("bash", bash);
hljs.registerLanguage("ini", ini);
hljs.registerLanguage("javascript", javascript);
hljs.registerLanguage("js", javascript);
hljs.registerLanguage("json", json);
hljs.registerLanguage("powershell", powershell);
hljs.registerLanguage("ps1", powershell);
hljs.registerLanguage("rust", rust);
hljs.registerLanguage("rs", rust);
hljs.registerLanguage("shell", shell);
hljs.registerLanguage("sh", shell);
hljs.registerLanguage("typescript", typescript);
hljs.registerLanguage("ts", typescript);
hljs.registerLanguage("xml", xml);
hljs.registerLanguage("html", xml);
hljs.registerLanguage("yaml", yaml);
hljs.registerLanguage("yml", yaml);
hljs.registerAliases(["toml"], { languageName: "ini" });

function textFromNode(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number" || typeof node === "bigint") {
    return String(node);
  }

  if (Array.isArray(node)) {
    return node.map(textFromNode).join("");
  }

  if (isValidElement(node)) {
    const element = node as ReactElement<{ children?: ReactNode }>;
    return textFromNode(element.props.children);
  }

  return "";
}

function languageFromClassName(className: string | undefined): string | undefined {
  return className
    ?.split(/\s+/)
    .find((name) => name.startsWith("language-"))
    ?.replace("language-", "");
}

function highlightedHtml(code: string, language: string | undefined): string {
  const normalizedLanguage = language?.toLowerCase();

  if (normalizedLanguage && hljs.getLanguage(normalizedLanguage)) {
    return hljs.highlight(code, { language: normalizedLanguage, ignoreIllegals: true }).value;
  }

  return hljs.highlightAuto(code).value;
}

const AUTODOC_TAG_RE = /<\/?[A-Za-z][A-Za-z0-9_.]*(?:\s+[A-Za-z][A-Za-z0-9_-]*=(?:"[^"]*"|'[^']*'))*\s*\/?>/g;
const AUTODOC_ATTR_RE = /([A-Za-z][A-Za-z0-9_-]*)(=)("[^"]*"|'[^']*')/g;

interface AutodocToken {
  text: string;
  cls?: string;
}

function highlightAutodocText(text: string): AutodocToken[] {
  // 与 \`\`\`typescript 块同源高亮：直接复用 hljs typescript，保证行为一致
  const html = highlightedHtml(text, "typescript");
  return [{ text: html, cls: "@html" }];
}

function tokenizeAutodocLine(line: string): AutodocToken[] {
  const tokens: AutodocToken[] = [];
  const push = (text: string, cls?: string) => {
    if (text) tokens.push({ text, cls });
  };

  // Rust doc 注释前缀：注释绿打底，其后内容照常分词
  const commentMatch = line.match(/^(\s*\/\/\/?\s?)/);
  let rest = line;
  if (commentMatch) {
    push(commentMatch[1], "autodoc-line-comment");
    rest = line.slice(commentMatch[1].length);
  }

  let last = 0;
  for (const match of rest.matchAll(AUTODOC_TAG_RE)) {
    const tagStart = match.index ?? 0;
    const plain = rest.slice(last, tagStart);
    if (commentMatch) {
      push(plain, "autodoc-line-comment");
    } else if (plain.trim()) {
      tokens.push(...highlightAutodocText(plain));
    } else {
      push(plain);
    }

    const tag = match[0];
    const openBracket = tag.startsWith("</") ? "</" : "<";
    const trailing = tag.endsWith("/>") ? "/>" : ">";
    const inner = tag.slice(openBracket.length, tag.length - trailing.length);

    push(openBracket, "autodoc-tag-bracket");
    const nameMatch = inner.match(/^[A-Za-z][A-Za-z0-9_.]*/);
    const name = nameMatch ? nameMatch[0] : "";
    push(name, "autodoc-tag");

    const attrRest = inner.slice(name.length);
    let attrLast = 0;
    for (const attr of attrRest.matchAll(AUTODOC_ATTR_RE)) {
      const attrStart = attr.index ?? 0;
      push(attrRest.slice(attrLast, attrStart), commentMatch ? "autodoc-line-comment" : undefined);
      push(attr[1], "autodoc-attr-name");
      push(attr[2]);
      push(attr[3], "autodoc-attr-value");
      attrLast = attrStart + attr[0].length;
    }
    const attrTail = attrRest.slice(attrLast);
    if (commentMatch) {
      push(attrTail, "autodoc-line-comment");
    } else if (attrTail.trim()) {
      tokens.push(...highlightAutodocText(attrTail));
    } else {
      push(attrTail);
    }

    push(trailing, "autodoc-tag-bracket");
    last = tagStart + tag.length;
  }
  const tail = rest.slice(last);
  if (commentMatch) {
    push(tail, "autodoc-line-comment");
  } else if (tail.trim()) {
    tokens.push(...highlightAutodocText(tail));
  } else {
    push(tail);
  }
  return tokens;
}

function AutodocCode({ code }: { code: string }) {
  const lines = code.split("\n");
  return (
    <code className="hljs autodoc-doc">
      {lines.map((line, i) => (
        <span key={i}>
          {tokenizeAutodocLine(line).map((tok, j) => {
            if (tok.cls === "@html") {
              return <span key={j} dangerouslySetInnerHTML={{ __html: tok.text }} />;
            }
            if (tok.cls) {
              return (
                <span key={j} className={tok.cls}>
                  {tok.text}
                </span>
              );
            }
            return <span key={j}>{tok.text}</span>;
          })}
          {i < lines.length - 1 ? "\n" : null}
        </span>
      ))}
    </code>
  );
}

function Pre(props: HTMLAttributes<HTMLPreElement>) {
  const child = Children.only(props.children) as ReactElement<{
    children?: ReactNode;
    className?: string;
  }>;
  const code = textFromNode(child.props.children).replace(/\n$/, "");
  const language = languageFromClassName(child.props.className);

  if (language === "autodoc") {
    return (
      <pre {...props}>
        <span className="autodoc-lang" aria-hidden="true">
          autodoc
        </span>
        <AutodocCode code={code} />
      </pre>
    );
  }

  const className = ["hljs", child.props.className].filter(Boolean).join(" ");

  return (
    <pre {...props}>
      <code
        className={className}
        dangerouslySetInnerHTML={{ __html: highlightedHtml(code, language) }}
      />
    </pre>
  );
}

const components: MDXComponents = {
  pre: Pre,
  table: ({ children }) => <MdxAntdTable>{children}</MdxAntdTable>,
  DocsVerifyStatus,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
