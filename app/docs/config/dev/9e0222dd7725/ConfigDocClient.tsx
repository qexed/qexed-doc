"use client";

import {
  Fragment,
  createContext,
  useContext,
  useMemo,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type UIEvent,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import seti from "@/app/components/seti-icons.json";
import { setiFont } from "@/app/components/seti-font";

type ConfigField = {
  path: string;
  description: string;
  value_type: string;
  default_value: string | null;
  warning: string | null;
  danger: string | null;
  pending_deprecated: string | null;
  deprecated: string | null;
  migration_notice: string | null;
};

type ConfigDocLabels = {
  path: string;
  valueType: string;
  defaultValue: string;
  currentValue: string;
  description: string;
  notice: string;
  none: string;
  notLoaded: string;
  missing: string;
  editorTitle: string;
  editorSubtitle: string;
  upload: string;
  clear: string;
  copy: string;
  copied: string;
  pastePlaceholder: string;
  parseOk: string;
  parseError: string;
  matchedFields: string;
  fileLabel: string;
  complexDetails: string;
  detailsLink: string;
  viewDetails: string;
  fieldUnit: string;
  danger: string;
  warning: string;
  pendingDeprecated: string;
  deprecated: string;
  migration: string;
};

type ConfigDocContextValue = {
  appName: string;
  configPath: string;
  configDocs: ConfigDocFile[];
  commit: string;
  lang: string;
  fields: ConfigField[];
  labels: ConfigDocLabels;
  source: string;
  values: Record<string, unknown> | null;
  error: string | null;
  matchedFieldCount: number;
  setSourceText: (source: string) => void;
};

type ConfigDocFile = {
  name: string;
  configPath: string;
  route: string;
  description: string;
};

type ConfigTreeNode = {
  name: string;
  path: string;
  children: ConfigTreeNode[];
  doc?: ConfigDocFile;
};

type LookupResult = {
  found: boolean;
  value?: unknown;
};

type RichTextPart =
  | {
      type: "text";
      text: string;
    }
  | {
      type: "code";
      language: string;
      code: string;
    };

const DEFAULT_LABELS: ConfigDocLabels = {
  path: "Path",
  valueType: "Type",
  defaultValue: "Default",
  currentValue: "Current",
  description: "Description",
  notice: "Notice",
  none: "None",
  notLoaded: "Paste or upload TOML to preview current values.",
  missing: "Not provided",
  editorTitle: "TOML preview",
  editorSubtitle: "Paste or upload a config file. Matching fields update in the table.",
  upload: "Upload TOML",
  clear: "Clear",
  copy: "Copy",
  copied: "Copied",
  pastePlaceholder: "Paste TOML here...",
  parseOk: "TOML parsed",
  parseError: "TOML parse error",
  matchedFields: "matched fields",
  fileLabel: "TOML",
  complexDetails: "Complex Type Details",
  detailsLink: "See #{path}",
  viewDetails: "View details",
  fieldUnit: "fields",
  danger: "Danger",
  warning: "Warning",
  pendingDeprecated: "Pending deprecated",
  deprecated: "Deprecated",
  migration: "Migration",
};

const ConfigDocContext = createContext<ConfigDocContextValue | null>(null);

export function ConfigDocProvider({
  appName,
  configPath,
  configDocs,
  commit,
  lang,
  fields,
  labels,
  children,
}: {
  appName: string;
  configPath: string;
  configDocs: ConfigDocFile[];
  commit: string;
  lang: string;
  fields: ConfigField[];
  labels: ConfigDocLabels;
  children: ReactNode;
}) {
  const mergedLabels = useMemo(
    () => ({
      ...DEFAULT_LABELS,
      ...labels,
    }),
    [labels],
  );
  const [source, setSource] = useState("");
  const [parseState, setParseState] = useState<{
    values: Record<string, unknown> | null;
    error: string | null;
  }>({ values: null, error: null });

  const setSourceText = (nextSource: string) => {
    setSource(nextSource);
    if (!nextSource.trim()) {
      setParseState({ values: null, error: null });
      return;
    }

    try {
      setParseState({ values: parseToml(nextSource), error: null });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setParseState({ values: null, error: message });
    }
  };

  const matchedFieldCount = useMemo(() => {
    const values = parseState.values;
    if (!values) {
      return 0;
    }

    return fields.filter((field) => getValueAtPath(values, field.path).found).length;
  }, [fields, parseState.values]);

  const value = useMemo<ConfigDocContextValue>(
    () => ({
      appName,
      configPath,
      configDocs,
      commit,
      lang,
      fields,
      labels: mergedLabels,
      source,
      values: parseState.values,
      error: parseState.error,
      matchedFieldCount,
      setSourceText,
    }),
    [
      appName,
      configPath,
      configDocs,
      commit,
      lang,
      fields,
      mergedLabels,
      source,
      parseState.values,
      parseState.error,
      matchedFieldCount,
    ],
  );

  return (
    <ConfigDocContext.Provider value={value}>
      <ConfigDocStyles />
      {children}
    </ConfigDocContext.Provider>
  );
}

export function ConfigDocEditor() {
  const {
    configPath,
    configDocs,
    fields,
    labels,
    source,
    values,
    error,
    matchedFieldCount,
    setSourceText,
  } = useConfigDoc();
  const lineNumberRef = useRef<HTMLPreElement>(null);

  const lineNumbers = useMemo(() => {
    const count = Math.max(1, source.split(/\r?\n/).length);
    return Array.from({ length: count }, (_, index) => index + 1).join("\n");
  }, [source]);

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setSourceText(event.target.value);
  };

  const handleScroll = (event: UIEvent<HTMLTextAreaElement>) => {
    if (lineNumberRef.current) {
      lineNumberRef.current.scrollTop = event.currentTarget.scrollTop;
    }
  };

  const handleUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) {
      return;
    }

    void file.text().then((content) => {
      setSourceText(content);
    });
  };

  const status = error
    ? `${labels.parseError}: ${error}`
    : values
      ? `${labels.parseOk}: ${matchedFieldCount}/${fields.length} ${labels.matchedFields}`
      : labels.notLoaded;

  return (
    <section className="qexed-vscode-shell" aria-label={labels.editorTitle}>
      <div className="qexed-vscode-activity" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div className="qexed-vscode-sidebar">
        <ConfigFileExplorer configDocs={configDocs} configPath={configPath} />
      </div>
      <div className="qexed-vscode-main">
        <div className="qexed-vscode-titlebar">
          <div>
            <div className="qexed-vscode-title">{labels.editorTitle}</div>
            <div className="qexed-vscode-subtitle">{labels.editorSubtitle}</div>
          </div>
          <div className="qexed-vscode-actions">
            <label className="qexed-vscode-button">
              {labels.upload}
              <input accept=".toml,text/toml,text/plain" onChange={handleUpload} type="file" />
            </label>
            <CopySourceButton />
            <button className="qexed-vscode-button" onClick={() => setSourceText("")} type="button">
              {labels.clear}
            </button>
          </div>
        </div>
        <div className="qexed-vscode-tabbar">
          <span className="qexed-vscode-tab">{fileNameFromPath(configPath) || labels.fileLabel}</span>
        </div>
        <div className="qexed-vscode-editor">
          <pre className="qexed-vscode-lines" aria-hidden="true" ref={lineNumberRef}>
            {lineNumbers}
          </pre>
          <textarea
            aria-label={labels.editorTitle}
            className="qexed-vscode-textarea"
            onChange={handleChange}
            onScroll={handleScroll}
            placeholder={labels.pastePlaceholder}
            spellCheck={false}
            value={source}
          />
        </div>
        <div className={`qexed-vscode-status ${error ? "is-error" : values ? "is-ok" : ""}`}>
          {status}
        </div>
      </div>
    </section>
  );
}


function SetiIcon({ name }: { name: string }) {
  const data = seti as {
    icons: Record<string, { char: string; color: string }>;
    extensions: Record<string, { icon: string; color: string }>;
  };
  const extension = name.includes(".") ? name.split(".").pop()?.toLowerCase() : undefined;
  const mapped = name === "folder" || name === "folder-open" ? undefined : data.extensions[extension ?? ""];
  const icon = name === "folder" || name === "folder-open"
    ? data.icons.folder
    : data.icons[mapped?.icon ?? "default"] ?? data.icons.default;
  const color = name === "folder" || name === "folder-open" ? "#dcb67a" : mapped?.color ?? icon.color;
  return <span className="qexed-seti-icon" style={{ color }} aria-hidden="true">{icon.char}</span>;
}

function ConfigFileExplorer({
  configDocs,
  configPath,
}: {
  configDocs: ConfigDocFile[];
  configPath: string;
}) {
  const pathname = usePathname();
  const currentPath = normalizeConfigPath(configPath);
  const [realFiles, setRealFiles] = useState<string[] | null>(null);
  const [localStatus, setLocalStatus] = useState("未连接本机进程");
  const configTree = useMemo(() => buildConfigTree(configDocs), [configDocs]);
  const basePath = useMemo(() => {
    const normalizedPath = pathname.replace(/\/$/, "");
    const segments = normalizedPath.split("/").filter(Boolean);
    segments.pop();
    return segments.length > 0 ? `/${segments.join("/")}` : "/";
  }, [pathname]);

  useEffect(() => {
    let disposed = false;
    const load = () => {
      void import("@tauri-apps/api/core")
        .then(async ({ invoke, isTauri }) => {
          if (!isTauri()) return null;
          const selectedPid = window.localStorage.getItem("qexed-selected-pid");
          const processes = await invoke<Array<{ pid: number; configPath: string; files: string[] }>>("scan_running_qexed");
          return processes.find((item) => String(item.pid) === selectedPid) ?? null;
        })
        .then((process) => {
          if (disposed) return;
          setRealFiles(process?.files ?? null);
          setLocalStatus(process ? "本机 PID " + process.pid + " · " + process.configPath : "未连接本机进程");
        })
        .catch(() => {
          if (!disposed) {
            setRealFiles(null);
            setLocalStatus("读取本机配置目录失败");
          }
        });
    };
    load();
    window.addEventListener("qexed-process-changed", load);
    return () => {
      disposed = true;
      window.removeEventListener("qexed-process-changed", load);
    };
  }, []);

  const statusFor = (name: string) => (realFiles && !realFiles.includes(name) ? "is-missing" : "");
  const unusedFiles = realFiles?.filter((name) => !configDocs.some((doc) => doc.configPath.endsWith("/" + name))) ?? [];

  return (
    <>
      <div className="qexed-vscode-sidebar-header">
        <div className="qexed-vscode-sidebar-title">
          <span>RUN</span><small>{localStatus}</small>
        </div>
        <div className="qexed-vscode-sidebar-actions" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
      </div>
      <div className="qexed-vscode-tree" aria-label="RUN">
        <ConfigTreeNodes basePath={basePath} currentPath={currentPath} nodes={configTree} statusFor={statusFor} />
        {["logs", "plugins", "resourcepacks", "world"].map((folder) => (
          <div className="qexed-vscode-tree-folder" key={folder}>
            <span className="qexed-vscode-tree-arrow" aria-hidden="true" />
            <span>{folder}</span>
          </div>
        ))}
        {unusedFiles.map((file) => (
          <div className="qexed-vscode-tree-file is-unused" key={file}>
            <span className="qexed-vscode-tree-twist" />
            <SetiIcon name={file} />
            <span>{file}</span>
          </div>
        ))}
        {["qexed.exe"].map((file) => (
          <div className="qexed-vscode-tree-file" key={file}>
            <SetiIcon name={file} />
            <span>{file}</span>
          </div>
        ))}
      </div>
    </>
  );
}

function ConfigTreeNodes({
  basePath,
  currentPath,
  nodes,
  statusFor,
}: {
  basePath: string;
  currentPath: string;
  nodes: ConfigTreeNode[];
  statusFor: (name: string) => string;
}) {
  return (
    <>
      {nodes.map((node) =>
        node.doc ? (
          <a
            aria-current={normalizeConfigPath(node.doc.configPath) === currentPath ? "page" : undefined}
            className={`qexed-vscode-tree-file ${normalizeConfigPath(node.doc.configPath) === currentPath ? "is-active" : ""} ${statusFor(node.name)}`}
            href={`${basePath === "/" ? "" : basePath}/${node.doc.route}`}
            key={node.path}
            title={node.doc.description}
          >
            <span className="qexed-vscode-tree-twist" />
            <SetiIcon name={node.name} />
            <span>{node.name}</span>
          </a>
        ) : (
          <Fragment key={node.path}>
            <div className="qexed-vscode-tree-folder is-open">
              <span className="qexed-vscode-tree-arrow is-open" aria-hidden="true" />
              <span>{node.name}</span>
            </div>
            <div className="qexed-vscode-tree-group">
              <ConfigTreeNodes basePath={basePath} currentPath={currentPath} nodes={node.children} statusFor={statusFor} />
            </div>
          </Fragment>
        ),
      )}
    </>
  );
}

function buildConfigTree(configDocs: ConfigDocFile[]) {
  const nodes: ConfigTreeNode[] = [];

  for (const doc of configDocs) {
    const parts = normalizeConfigPath(doc.configPath).split("/").filter(Boolean);
    let siblings = nodes;
    let currentPath = "";

    parts.forEach((part, index) => {
      currentPath = currentPath ? `${currentPath}/${part}` : part;
      let node = siblings.find((candidate) => candidate.name === part);
      if (!node) {
        node = { name: part, path: currentPath, children: [] };
        siblings.push(node);
      }

      if (index === parts.length - 1) {
        node.doc = doc;
      } else {
        siblings = node.children;
      }
    });
  }

  return sortConfigTree(nodes);
}

function sortConfigTree(nodes: ConfigTreeNode[]): ConfigTreeNode[] {
  return nodes
    .map((node) => ({
      ...node,
      children: sortConfigTree(node.children),
    }))
    .sort((left, right) => {
      if (Boolean(left.doc) !== Boolean(right.doc)) {
        return left.doc ? 1 : -1;
      }

      return left.name.localeCompare(right.name);
    });
}

function normalizeConfigPath(path: string) {
  return path.replaceAll("\\", "/").split("/").filter(Boolean).join("/");
}

function fileNameFromPath(path: string) {
  return normalizeConfigPath(path).split("/").at(-1) || "";
}

export function ConfigFieldTable() {
  const { fields, labels } = useConfigDoc();
  const topLevelFields = fields.filter((field) => isTopLevelField(field, fields));

  return (
    <div className="qexed-config-table-wrap">
      <table className="qexed-config-table">
        <thead>
          <tr>
            <th>{labels.path}</th>
            <th>{labels.valueType}</th>
            <th>{labels.defaultValue}</th>
            <th>{labels.currentValue}</th>
            <th>{labels.description}</th>
            <th>{labels.notice}</th>
          </tr>
        </thead>
        <tbody>
          {topLevelFields.map((field) => (
            <tr key={field.path}>
              <td>
                <code>{field.path}</code>
              </td>
              <td>
                <code>{field.value_type}</code>
              </td>
              <td>
                <DefaultValue field={field} linkComplex={hasDirectChildren(field, fields)} />
              </td>
              <td>
                <CurrentValue field={field} linkComplex={hasDirectChildren(field, fields)} />
              </td>
              <td>
                <RichText text={field.description} />
              </td>
              <td>
                <NoticeList field={field} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ConfigComplexDetails() {
  const { fields, labels } = useConfigDoc();
  const complexFields = fields.filter((field) => isComplexField(field) && hasDirectChildren(field, fields));

  if (complexFields.length === 0) {
    return null;
  }

  return (
    <section className="qexed-complex-details">
      <h2>{labels.complexDetails}</h2>
      {complexFields.map((field) => {
        const childPrefix = `${field.path}.`;
        const children = fields.filter((candidate) => isDirectChildPath(candidate.path, childPrefix));

        return (
          <section className="qexed-complex-field" id={detailsId(field.path)} key={field.path}>
            <h3>
              <code>{field.path}</code>
            </h3>
            <dl>
              <div>
                <dt>{labels.valueType}</dt>
                <dd>
                  <code>{field.value_type}</code>
                </dd>
              </div>
              <div>
                <dt>{labels.defaultValue}</dt>
                <dd>
                  {children.length > 0 ? <span className="qexed-muted">{labels.none}</span> : <DefaultValue field={field} />}
                </dd>
              </div>
              <div>
                <dt>{labels.currentValue}</dt>
                <dd>
                  <CurrentValue field={field} />
                </dd>
              </div>
              <div>
                <dt>{labels.description}</dt>
                <dd>
                  <RichText text={field.description} />
                </dd>
              </div>
            </dl>
            <NoticeList field={field} />
            {children.length > 0 ? <NestedFieldTable allFields={fields} fields={children} /> : null}
          </section>
        );
      })}
    </section>
  );
}

export function CopyableCodeBlock({
  code,
  language = "text",
  compact = false,
}: {
  code: string;
  language?: string;
  compact?: boolean;
}) {
  const labels = useContext(ConfigDocContext)?.labels ?? DEFAULT_LABELS;
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) {
      return;
    }

    await navigator.clipboard.writeText(code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className={`qexed-code-block ${compact ? "is-compact" : ""}`}>
      <div className="qexed-code-toolbar">
        <span>{language}</span>
        <button onClick={() => void copy()} type="button">
          {copied ? labels.copied : labels.copy}
        </button>
      </div>
      <pre>
        <code>
          <HighlightedCode code={code} language={language} />
        </code>
      </pre>
    </div>
  );
}

function HighlightedCode({ code, language }: { code: string; language: string }) {
  const parts = language === "toml" ? highlightToml(code) : [{ className: "", text: code }];

  return (
    <>
      {parts.map((part, index) => (
        <span className={part.className || undefined} key={`${index}:${part.text}`}>
          {part.text}
        </span>
      ))}
    </>
  );
}

function NestedFieldTable({ allFields, fields }: { allFields: ConfigField[]; fields: ConfigField[] }) {
  const { labels } = useConfigDoc();

  return (
    <div className="qexed-config-table-wrap">
      <table className="qexed-config-table is-nested">
        <thead>
          <tr>
            <th>{labels.path}</th>
            <th>{labels.valueType}</th>
            <th>{labels.defaultValue}</th>
            <th>{labels.currentValue}</th>
            <th>{labels.description}</th>
            <th>{labels.notice}</th>
          </tr>
        </thead>
        <tbody>
          {fields.map((field) => (
            <tr key={field.path}>
              <td>
                <code>{field.path}</code>
              </td>
              <td>
                <code>{field.value_type}</code>
              </td>
              <td>
                <DefaultValue field={field} linkComplex={hasDirectChildren(field, allFields)} />
              </td>
              <td>
                <CurrentValue field={field} linkComplex={hasDirectChildren(field, allFields)} />
              </td>
              <td>
                <RichText text={field.description} />
              </td>
              <td>
                <NoticeList field={field} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CopySourceButton() {
  const { labels, source } = useConfigDoc();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    if (!source || typeof navigator === "undefined" || !navigator.clipboard) {
      return;
    }

    await navigator.clipboard.writeText(source);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <button className="qexed-vscode-button" disabled={!source} onClick={() => void copy()} type="button">
      {copied ? labels.copied : labels.copy}
    </button>
  );
}

function DefaultValue({ field, linkComplex = false }: { field: ConfigField; linkComplex?: boolean }) {
  const { labels } = useConfigDoc();
  if (linkComplex && isComplexField(field)) {
    return <ComplexDetailsLink field={field} />;
  }

  if (!field.default_value) {
    return <span className="qexed-muted">{labels.none}</span>;
  }

  return <ValueDisplay text={field.default_value} />;
}

function CurrentValue({ field, linkComplex = false }: { field: ConfigField; linkComplex?: boolean }) {
  const { labels, values } = useConfigDoc();
  if (linkComplex && isComplexField(field)) {
    return <ComplexDetailsLink field={field} />;
  }

  if (!values) {
    return <span className="qexed-muted">{labels.notLoaded}</span>;
  }

  const result = getValueAtPath(values, field.path);
  if (!result.found) {
    return <span className="qexed-missing">{labels.missing}</span>;
  }

  return <ValueDisplay text={formatValue(result.value)} />;
}

function ValueDisplay({ text }: { text: string }) {
  const isLarge = text.includes("\n") || text.length > 120;
  if (isLarge) {
    return <ExpandableValue code={prettyCode(text)} language={guessLanguage(text)} />;
  }

  return <code>{text}</code>;
}

function ExpandableValue({ code, language }: { code: string; language: string }) {
  const { labels } = useConfigDoc();

  return (
    <details className="qexed-expandable-value">
      <summary>{labels.viewDetails}</summary>
      <CopyableCodeBlock code={code} compact language={language} />
    </details>
  );
}

function ComplexDetailsLink({ field }: { field: ConfigField }) {
  const { labels } = useConfigDoc();
  const text = labels.detailsLink.replace("{path}", field.path);

  return (
    <a className="qexed-details-link" href={`#${detailsId(field.path)}`}>
      {text}
    </a>
  );
}

function NoticeList({ field }: { field: ConfigField }) {
  const { labels } = useConfigDoc();
  const notices = [
    [labels.danger, field.danger],
    [labels.warning, field.warning],
    [labels.pendingDeprecated, field.pending_deprecated],
    [labels.deprecated, field.deprecated],
    [labels.migration, field.migration_notice],
  ].filter((notice): notice is [string, string] => Boolean(notice[1]));

  if (notices.length === 0) {
    return <span className="qexed-muted">{labels.none}</span>;
  }

  return (
    <ul className="qexed-notice-list">
      {notices.map(([label, value]) => (
        <li key={`${label}:${value}`}>
          <strong>{label}:</strong> <RichText text={value} />
        </li>
      ))}
    </ul>
  );
}

function RichText({ text }: { text: string }) {
  const parts = splitFencedCode(text);
  if (parts.length === 1 && parts[0].type === "text") {
    return <>{renderTextLines(parts[0].text)}</>;
  }

  return (
    <div className="qexed-rich-text">
      {parts.map((part, index) =>
        part.type === "code" ? (
          <CopyableCodeBlock code={part.code} key={`code-${index}`} language={part.language} />
        ) : (
          <p key={`text-${index}`}>{renderTextLines(part.text)}</p>
        ),
      )}
    </div>
  );
}

function splitFencedCode(text: string): RichTextPart[] {
  const parts: RichTextPart[] = [];
  const textLines: string[] = [];
  const codeLines: string[] = [];
  let inCode = false;
  let language = "text";

  const flushText = () => {
    const block = textLines.join("\n").trim();
    textLines.length = 0;
    if (block) {
      parts.push({ type: "text", text: block });
    }
  };

  for (const line of text.split(/\r?\n/)) {
    const openFence = line.match(/^```([A-Za-z0-9_-]+)?\s*$/);
    if (!inCode && openFence) {
      flushText();
      inCode = true;
      language = openFence[1] || "text";
      continue;
    }

    if (inCode && line.trim() === "```") {
      parts.push({
        type: "code",
        language,
        code: codeLines.join("\n"),
      });
      codeLines.length = 0;
      inCode = false;
      language = "text";
      continue;
    }

    if (inCode) {
      codeLines.push(line);
    } else {
      textLines.push(line);
    }
  }

  if (inCode) {
    parts.push({
      type: "code",
      language,
      code: codeLines.join("\n"),
    });
  } else {
    flushText();
  }

  return parts.length > 0 ? parts : [{ type: "text", text }];
}

function renderTextLines(text: string): ReactNode[] {
  return text.split(/\r?\n/).flatMap((line, index) =>
    index === 0
      ? [line]
      : [
          <Fragment key={`br-${index}`}>
            <br />
          </Fragment>,
          line,
        ],
  );
}

function useConfigDoc() {
  const context = useContext(ConfigDocContext);
  if (!context) {
    throw new Error("ConfigDoc components must be rendered inside ConfigDocProvider.");
  }

  return context;
}

function getValueAtPath(root: Record<string, unknown>, path: string): LookupResult {
  let current: unknown = root;
  for (const part of path.split(".")) {
    if (!isRecord(current) || !(part in current)) {
      return { found: false };
    }
    current = current[part];
  }

  return { found: true, value: current };
}

function isDirectChildPath(path: string, parentPrefix: string) {
  const suffix = path.startsWith(parentPrefix) ? path.slice(parentPrefix.length) : "";
  return suffix.length > 0 && !suffix.includes(".");
}

function isTopLevelField(field: ConfigField, fields: ConfigField[]) {
  return !fields.some(
    (candidate) => isComplexField(candidate) && field.path.startsWith(`${candidate.path}.`),
  );
}

function isComplexField(field: ConfigField) {
  return field.value_type === "object" || field.value_type === "array";
}

function hasDirectChildren(field: ConfigField, fields: ConfigField[]) {
  const childPrefix = `${field.path}.`;
  return fields.some((candidate) => isDirectChildPath(candidate.path, childPrefix));
}

function detailsId(path: string) {
  return `config-${path.replace(/[^A-Za-z0-9_-]+/g, "-")}`;
}

function formatValue(value: unknown): string {
  if (typeof value === "string") {
    return quoteTomlString(value);
  }
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  if (value === null) {
    return "<null>";
  }

  return formatTomlFragment(value);
}

function prettyCode(text: string): string {
  return text;
}

function guessLanguage(text: string): string {
  const trimmed = text.trim();
  if (trimmed.includes("=") || trimmed.startsWith("[") || trimmed.startsWith("{")) {
    return "toml";
  }

  return "text";
}

function formatTomlFragment(value: unknown): string {
  if (Array.isArray(value)) {
    return formatTomlValue(value);
  }
  if (isRecord(value)) {
    return formatTomlObject(value, "");
  }

  return formatTomlValue(value);
}

function formatTomlObject(value: Record<string, unknown>, prefix: string): string {
  const assignments: string[] = [];
  const sections: string[] = [];

  for (const [key, nestedValue] of Object.entries(value)) {
    if (nestedValue === null) {
      continue;
    }

    if (isRecord(nestedValue)) {
      const section = prefix ? `${prefix}.${key}` : key;
      const body = formatTomlObject(nestedValue, section);
      if (body) {
        sections.push(`[${section}]\n${body}`);
      }
      continue;
    }

    assignments.push(`${formatTomlKey(key)} = ${formatTomlValue(nestedValue)}`);
  }

  return [...assignments, ...sections].join("\n\n") || "{}";
}

function formatTomlValue(value: unknown): string {
  if (typeof value === "string") {
    return quoteTomlString(value);
  }
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map(formatTomlValue).join(", ")}]`;
  }
  if (isRecord(value)) {
    const entries = Object.entries(value)
      .filter(([, nestedValue]) => nestedValue !== null)
      .map(([key, nestedValue]) => `${formatTomlKey(key)} = ${formatTomlValue(nestedValue)}`);
    return `{ ${entries.join(", ")} }`;
  }

  return "\"<null>\"";
}

function formatTomlKey(key: string): string {
  return /^[A-Za-z0-9_-]+$/.test(key) ? key : quoteTomlString(key);
}

function quoteTomlString(value: string): string {
  return JSON.stringify(value);
}

function highlightToml(code: string): { className: string; text: string }[] {
  const parts: { className: string; text: string }[] = [];
  const push = (className: string, text: string) => {
    if (!text) {
      return;
    }
    const last = parts.at(-1);
    if (last && last.className === className) {
      last.text += text;
    } else {
      parts.push({ className, text });
    }
  };

  for (const line of code.split(/(\r?\n)/)) {
    if (line === "\n" || line === "\r\n") {
      push("", line);
      continue;
    }

    const section = line.match(/^(\s*\[\[?)([^\]]+)(\]?\]\s*)$/);
    if (section) {
      push("qexed-token-punctuation", section[1]);
      push("qexed-token-section", section[2]);
      push("qexed-token-punctuation", section[3]);
      continue;
    }

    const equalIndex = findTopLevelEqual(line);
    if (equalIndex >= 0) {
      push("qexed-token-key", line.slice(0, equalIndex).trimEnd());
      push("", line.slice(line.slice(0, equalIndex).trimEnd().length, equalIndex));
      push("qexed-token-punctuation", "=");
      highlightTomlValue(line.slice(equalIndex + 1), push);
      continue;
    }

    highlightTomlValue(line, push);
  }

  return parts;
}

function highlightTomlValue(value: string, push: (className: string, text: string) => void) {
  const tokenPattern = /("(?:\\.|[^"\\])*"|'[^']*'|\btrue\b|\bfalse\b|[+-]?\b\d+(?:\.\d+)?\b|#.*$|[\[\]{}=,])/g;
  let index = 0;
  for (const match of value.matchAll(tokenPattern)) {
    const token = match[0];
    const start = match.index ?? 0;
    push("", value.slice(index, start));

    if (token.startsWith("\"") || token.startsWith("'")) {
      push("qexed-token-string", token);
    } else if (token === "true" || token === "false") {
      push("qexed-token-boolean", token);
    } else if (token.startsWith("#")) {
      push("qexed-token-comment", token);
    } else if (/^[+-]?\d/.test(token)) {
      push("qexed-token-number", token);
    } else {
      push("qexed-token-punctuation", token);
    }

    index = start + token.length;
  }
  push("", value.slice(index));
}

function parseToml(source: string): Record<string, unknown> {
  const root: Record<string, unknown> = {};
  let tablePath: string[] = [];
  let pending = "";

  for (const rawLine of source.split(/\r?\n/)) {
    const line = stripComment(rawLine).trim();
    if (!line) {
      continue;
    }

    if (pending) {
      pending = `${pending}\n${line}`;
      if (!isBalanced(pending)) {
        continue;
      }
      applyTomlStatement(root, tablePath, pending);
      pending = "";
      continue;
    }

    if (line.startsWith("[") && line.endsWith("]") && isBalanced(line)) {
      const arrayTable = line.startsWith("[[") && line.endsWith("]]");
      const inner = arrayTable ? line.slice(2, -2).trim() : line.slice(1, -1).trim();
      tablePath = parseKeyPath(inner);
      if (arrayTable) {
        appendArrayTable(root, tablePath);
      } else {
        ensureTable(root, tablePath);
      }
      continue;
    }

    if (!line.includes("=")) {
      throw new Error(`Unsupported TOML line: ${line}`);
    }

    if (!isBalanced(line)) {
      pending = line;
      continue;
    }

    applyTomlStatement(root, tablePath, line);
  }

  if (pending) {
    throw new Error("Unclosed TOML value.");
  }

  return root;
}

function applyTomlStatement(root: Record<string, unknown>, tablePath: string[], statement: string) {
  const equalIndex = findTopLevelEqual(statement);
  if (equalIndex < 0) {
    throw new Error(`Invalid TOML assignment: ${statement}`);
  }

  const key = statement.slice(0, equalIndex).trim();
  const value = statement.slice(equalIndex + 1).trim();
  const target = getTable(root, tablePath);
  setDottedValue(target, parseKeyPath(key), parseTomlValue(value));
}

function parseTomlValue(value: string): unknown {
  const trimmed = value.trim();
  if (!trimmed) {
    return "";
  }

  if (trimmed.startsWith("\"\"\"") && trimmed.endsWith("\"\"\"")) {
    return trimmed.slice(3, -3);
  }
  if (trimmed.startsWith("'''") && trimmed.endsWith("'''")) {
    return trimmed.slice(3, -3);
  }
  if (trimmed.startsWith("\"") && trimmed.endsWith("\"")) {
    return JSON.parse(trimmed);
  }
  if (trimmed.startsWith("'") && trimmed.endsWith("'")) {
    return trimmed.slice(1, -1);
  }
  if (trimmed === "true") {
    return true;
  }
  if (trimmed === "false") {
    return false;
  }
  if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
    const inner = trimmed.slice(1, -1).trim();
    return inner ? splitTopLevel(inner, ",").map(parseTomlValue) : [];
  }
  if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
    const table: Record<string, unknown> = {};
    const inner = trimmed.slice(1, -1).trim();
    for (const part of inner ? splitTopLevel(inner, ",") : []) {
      const equalIndex = findTopLevelEqual(part);
      if (equalIndex < 0) {
        throw new Error(`Invalid inline table item: ${part}`);
      }
      const key = parseKeyPath(part.slice(0, equalIndex).trim());
      const nestedValue = parseTomlValue(part.slice(equalIndex + 1).trim());
      setDottedValue(table, key, nestedValue);
    }
    return table;
  }

  const normalizedNumber = trimmed.replaceAll("_", "");
  if (/^[+-]?\d+$/.test(normalizedNumber)) {
    return Number.parseInt(normalizedNumber, 10);
  }
  if (/^[+-]?(\d+\.\d*|\d*\.\d+)([eE][+-]?\d+)?$/.test(normalizedNumber)) {
    return Number.parseFloat(normalizedNumber);
  }

  return trimmed;
}

function stripComment(line: string): string {
  let quote: "\"" | "'" | null = null;
  let escaped = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (quote === "\"" && char === "\\" && !escaped) {
      escaped = true;
      continue;
    }
    if ((char === "\"" || char === "'") && !escaped) {
      quote = quote === char ? null : quote ?? char;
    }
    if (char === "#" && quote === null) {
      return line.slice(0, index);
    }
    escaped = false;
  }

  return line;
}

function isBalanced(value: string): boolean {
  let quote: "\"" | "'" | null = null;
  let escaped = false;
  let squareDepth = 0;
  let curlyDepth = 0;

  for (let index = 0; index < value.length; index += 1) {
    const char = value[index];
    if (quote === "\"" && char === "\\" && !escaped) {
      escaped = true;
      continue;
    }
    if ((char === "\"" || char === "'") && !escaped) {
      quote = quote === char ? null : quote ?? char;
    } else if (quote === null) {
      if (char === "[") {
        squareDepth += 1;
      } else if (char === "]") {
        squareDepth -= 1;
      } else if (char === "{") {
        curlyDepth += 1;
      } else if (char === "}") {
        curlyDepth -= 1;
      }
    }
    escaped = false;
  }

  return quote === null && squareDepth === 0 && curlyDepth === 0;
}

function findTopLevelEqual(value: string): number {
  let quote: "\"" | "'" | null = null;
  let escaped = false;
  let squareDepth = 0;
  let curlyDepth = 0;

  for (let index = 0; index < value.length; index += 1) {
    const char = value[index];
    if (quote === "\"" && char === "\\" && !escaped) {
      escaped = true;
      continue;
    }
    if ((char === "\"" || char === "'") && !escaped) {
      quote = quote === char ? null : quote ?? char;
    } else if (quote === null) {
      if (char === "[") {
        squareDepth += 1;
      } else if (char === "]") {
        squareDepth -= 1;
      } else if (char === "{") {
        curlyDepth += 1;
      } else if (char === "}") {
        curlyDepth -= 1;
      } else if (char === "=" && squareDepth === 0 && curlyDepth === 0) {
        return index;
      }
    }
    escaped = false;
  }

  return -1;
}

function splitTopLevel(value: string, separator: string): string[] {
  const result: string[] = [];
  let quote: "\"" | "'" | null = null;
  let escaped = false;
  let squareDepth = 0;
  let curlyDepth = 0;
  let start = 0;

  for (let index = 0; index < value.length; index += 1) {
    const char = value[index];
    if (quote === "\"" && char === "\\" && !escaped) {
      escaped = true;
      continue;
    }
    if ((char === "\"" || char === "'") && !escaped) {
      quote = quote === char ? null : quote ?? char;
    } else if (quote === null) {
      if (char === "[") {
        squareDepth += 1;
      } else if (char === "]") {
        squareDepth -= 1;
      } else if (char === "{") {
        curlyDepth += 1;
      } else if (char === "}") {
        curlyDepth -= 1;
      } else if (char === separator && squareDepth === 0 && curlyDepth === 0) {
        result.push(value.slice(start, index).trim());
        start = index + 1;
      }
    }
    escaped = false;
  }

  result.push(value.slice(start).trim());
  return result.filter(Boolean);
}

function parseKeyPath(value: string): string[] {
  return splitTopLevel(value, ".").map((part) => {
    const trimmed = part.trim();
    if ((trimmed.startsWith("\"") && trimmed.endsWith("\"")) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
      return trimmed.slice(1, -1);
    }
    return trimmed;
  });
}

function getTable(root: Record<string, unknown>, path: string[]): Record<string, unknown> {
  let current = root;
  for (const part of path) {
    const existing = current[part];
    if (Array.isArray(existing)) {
      const last = existing.at(-1);
      if (isRecord(last)) {
        current = last;
        continue;
      }
    }
    if (!isRecord(existing)) {
      current[part] = {};
    }
    current = current[part] as Record<string, unknown>;
  }

  return current;
}

function ensureTable(root: Record<string, unknown>, path: string[]) {
  getTable(root, path);
}

function appendArrayTable(root: Record<string, unknown>, path: string[]) {
  const parent = getTable(root, path.slice(0, -1));
  const key = path.at(-1);
  if (!key) {
    return;
  }

  const existing = parent[key];
  if (!Array.isArray(existing)) {
    parent[key] = [];
  }
  (parent[key] as Record<string, unknown>[]).push({});
}

function setDottedValue(target: Record<string, unknown>, path: string[], value: unknown) {
  let current = target;
  for (const part of path.slice(0, -1)) {
    if (!isRecord(current[part])) {
      current[part] = {};
    }
    current = current[part] as Record<string, unknown>;
  }

  const key = path.at(-1);
  if (key) {
    current[key] = value;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function ConfigDocStyles() {
  return (
    <style>{`
      .qexed-vscode-shell {
        display: grid;
        grid-template-columns: 44px minmax(190px, 260px) minmax(0, 1fr);
        overflow: hidden;
        margin: 24px 0;
        border: 1px solid #2b2b2b;
        border-radius: 8px;
        background: #1e1e1e;
        color: #d4d4d4;
        box-shadow: 0 18px 45px rgba(0, 0, 0, 0.24);
      }
      .qexed-vscode-activity {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 14px;
        padding-top: 16px;
        background: #333333;
      }
      .qexed-vscode-activity span {
        width: 16px;
        height: 16px;
        border-radius: 4px;
        border: 1px solid #858585;
      }
      .qexed-vscode-sidebar {
        min-width: 0;
        overflow: hidden;
        border-right: 1px solid #252526;
        background: #252526;
        color: #cccccc;
      }
      .qexed-vscode-sidebar-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding-right: 10px;
      }
      .qexed-vscode-sidebar-title {
        display: flex;
        align-items: center;
        gap: 6px;
        min-width: 0;
        padding: 12px 10px;
        color: #ffffff;
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0;
      }
      .qexed-vscode-sidebar-actions {
        display: flex;
        gap: 10px;
        flex: 0 0 auto;
      }
      .qexed-vscode-sidebar-actions span {
        width: 12px;
        height: 12px;
        border: 1px solid #b8b8b8;
        border-radius: 3px;
      }
      .qexed-vscode-tree {
        max-height: 440px;
        overflow: auto;
        padding-bottom: 10px;
        font: 13px/1.45 "Segoe UI", system-ui, sans-serif;
      }
      .qexed-vscode-tree-group {
        position: relative;
        margin-left: 16px;
      }
      .qexed-vscode-tree-group::before {
        content: "";
        position: absolute;
        top: 0;
        bottom: 0;
        left: 7px;
        border-left: 1px solid #404040;
      }
      .qexed-vscode-tree-folder,
      .qexed-vscode-tree-file {
        display: flex;
        align-items: center;
        gap: 7px;
        overflow: hidden;
        min-height: 28px;
        padding: 0 8px;
        color: #d4d4d4;
        text-decoration: none;
      }
      .qexed-vscode-tree-file:hover {
        background: #2a2d2e;
        color: #ffffff;
      }
      .qexed-vscode-tree-file.is-active {
        background: #37373d;
      }
      .qexed-vscode-tree-file.is-missing,
      .qexed-vscode-tree-file.is-missing:hover {
        color: #f14c4c;
      }
      .qexed-vscode-tree-file.is-deprecated-field,
      .qexed-vscode-tree-file.is-deprecated-field:hover {
        color: #cca700;
      }
      .qexed-vscode-tree-file.is-unused,
      .qexed-vscode-tree-file.is-unused:hover {
        color: #8a8a8a;
      }
      .qexed-vscode-tree-folder span:last-child,
      .qexed-vscode-tree-file span:last-child {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .qexed-vscode-tree-arrow,
      .qexed-vscode-tree-twist {
        position: relative;
        width: 16px;
        height: 16px;
        flex: 0 0 16px;
      }
      .qexed-vscode-tree-arrow::before {
        content: "";
        position: absolute;
        top: 4px;
        left: 5px;
        border-top: 4px solid transparent;
        border-bottom: 4px solid transparent;
        border-left: 5px solid #c5c5c5;
      }
      .qexed-vscode-tree-arrow.is-open::before {
        top: 5px;
        left: 3px;
        border-left: 4px solid transparent;
        border-right: 4px solid transparent;
        border-top: 5px solid #c5c5c5;
        border-bottom: 0;
      }

      @font-face {
        font-family: "qexed-seti";
        src: url("${setiFont}") format("woff");
      }
      .qexed-seti-icon {
        width: 18px;
        flex: 0 0 18px;
        font-family: "qexed-seti";
        font-size: 18px;
        line-height: 18px;
        text-align: center;
      }
      .qexed-vscode-main {
        min-width: 0;
      }
      .qexed-vscode-titlebar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        padding: 14px 16px;
        border-bottom: 1px solid #2d2d30;
      }
      .qexed-vscode-title {
        color: #ffffff;
        font-weight: 600;
      }
      .qexed-vscode-subtitle {
        margin-top: 4px;
        color: #9cdcfe;
        font-size: 13px;
      }
      .qexed-vscode-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .qexed-vscode-button,
      .qexed-code-toolbar button {
        border: 1px solid #3c3c3c;
        border-radius: 4px;
        background: #0e639c;
        color: #ffffff;
        cursor: pointer;
        font: 12px/1.2 inherit;
        padding: 7px 10px;
      }
      .qexed-vscode-button:disabled {
        cursor: not-allowed;
        opacity: 0.48;
      }
      .qexed-vscode-button input {
        display: none;
      }
      .qexed-vscode-tabbar {
        height: 36px;
        border-bottom: 1px solid #252526;
        background: #2d2d2d;
      }
      .qexed-vscode-tab {
        display: inline-flex;
        align-items: center;
        height: 36px;
        padding: 0 14px;
        border-right: 1px solid #252526;
        background: #1e1e1e;
        color: #ffffff;
        font: 13px/1 Consolas, "SFMono-Regular", Menlo, monospace;
      }
      .qexed-vscode-editor {
        display: grid;
        grid-template-columns: 56px minmax(0, 1fr);
        height: clamp(320px, 52vh, 560px);
        min-height: 0;
        overflow: hidden;
        background: #1e1e1e;
        font: 13px/1.55 Consolas, "SFMono-Regular", Menlo, monospace;
      }
      .qexed-vscode-lines {
        height: 100%;
        margin: 0;
        padding: 12px 12px 12px 0;
        color: #858585;
        overflow: hidden;
        text-align: right;
        user-select: none;
      }
      .qexed-vscode-textarea {
        width: 100%;
        min-width: 0;
        height: 100%;
        min-height: 0;
        padding: 12px 14px;
        border: 0;
        outline: none;
        overflow: auto;
        resize: none;
        background: transparent;
        color: #d4d4d4;
        caret-color: #ffffff;
        font: inherit;
      }
      .qexed-vscode-textarea::placeholder {
        color: #6a9955;
      }
      .qexed-vscode-status {
        padding: 7px 12px;
        background: #007acc;
        color: #ffffff;
        font-size: 12px;
      }
      .qexed-vscode-status.is-error {
        background: #a1260d;
      }
      .qexed-vscode-status.is-ok {
        background: #16825d;
      }
      .qexed-config-table-wrap {
        overflow-x: auto;
        margin: 18px 0;
      }
      .qexed-config-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 14px;
      }
      .qexed-config-table th,
      .qexed-config-table td {
        vertical-align: top;
        border: 1px solid rgba(127, 127, 127, 0.28);
        padding: 10px 12px;
      }
      .qexed-config-table th {
        background: rgba(30, 30, 30, 0.08);
        text-align: left;
      }
      .qexed-config-table code,
      .qexed-complex-details code {
        border-radius: 4px;
        padding: 2px 5px;
        background: rgba(127, 127, 127, 0.14);
      }
      .qexed-muted {
        color: #7a7a7a;
      }
      .qexed-missing {
        color: #c586c0;
      }
      .qexed-notice-list {
        margin: 0;
        padding-left: 18px;
      }
      .qexed-rich-text {
        display: grid;
        gap: 10px;
      }
      .qexed-rich-text p {
        margin: 0;
      }
      .qexed-code-block {
        overflow: hidden;
        border: 1px solid #30363d;
        border-radius: 6px;
        background: #0d1117;
      }
      .qexed-code-block.is-compact {
        max-width: 460px;
      }
      .qexed-code-toolbar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
        padding: 7px 9px;
        border-bottom: 1px solid #30363d;
        color: #9cdcfe;
        font-size: 12px;
      }
      .qexed-code-toolbar button {
        padding: 5px 8px;
      }
      .qexed-code-block pre {
        overflow: auto;
        margin: 0;
        padding: 10px 12px;
        color: #d4d4d4;
        font: 12px/1.55 Consolas, "SFMono-Regular", Menlo, monospace;
      }
      .qexed-token-key {
        color: #9cdcfe;
      }
      .qexed-token-section {
        color: #4ec9b0;
      }
      .qexed-token-string {
        color: #ce9178;
      }
      .qexed-token-number {
        color: #b5cea8;
      }
      .qexed-token-boolean {
        color: #569cd6;
      }
      .qexed-token-comment {
        color: #6a9955;
      }
      .qexed-token-punctuation {
        color: #d4d4d4;
      }
      .qexed-expandable-value summary {
        display: inline-flex;
        align-items: center;
        min-height: 28px;
        color: #0e639c;
        cursor: pointer;
        font-weight: 600;
      }
      .qexed-expandable-value[open] summary {
        margin-bottom: 8px;
      }
      .qexed-details-link {
        color: #0e639c;
        font-weight: 600;
        text-decoration: none;
      }
      .qexed-details-link:hover {
        text-decoration: underline;
      }
      .qexed-complex-field {
        margin-top: 22px;
      }
      .qexed-complex-field dl {
        display: grid;
        gap: 8px;
      }
      .qexed-complex-field dl > div {
        display: grid;
        grid-template-columns: minmax(120px, 180px) minmax(0, 1fr);
        gap: 12px;
      }
      .qexed-complex-field dt {
        color: #666666;
        font-weight: 600;
      }
      @media (max-width: 760px) {
        .qexed-vscode-shell {
          grid-template-columns: 36px minmax(0, 1fr);
        }
        .qexed-vscode-sidebar {
          display: none;
        }
        .qexed-vscode-titlebar {
          align-items: stretch;
          flex-direction: column;
        }
        .qexed-vscode-editor {
          grid-template-columns: 44px minmax(0, 1fr);
        }
        .qexed-complex-field dl > div {
          grid-template-columns: 1fr;
        }
      }
    `}</style>
  );
}
