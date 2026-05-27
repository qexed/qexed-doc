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

function Pre(props: HTMLAttributes<HTMLPreElement>) {
  const child = Children.only(props.children) as ReactElement<{
    children?: ReactNode;
    className?: string;
  }>;
  const code = textFromNode(child.props.children).replace(/\n$/, "");
  const language = languageFromClassName(child.props.className);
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
};

export function useMDXComponents(): MDXComponents {
  return components;
}
