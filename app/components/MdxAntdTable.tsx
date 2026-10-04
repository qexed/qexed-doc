"use client";

import { Children, isValidElement, useEffect, useState, type ReactElement, type ReactNode } from "react";
import { Table } from "antd";
import type { ColumnsType } from "antd/es/table";

type CellElement = ReactElement<{
  children?: ReactNode;
  colSpan?: number;
  rowSpan?: number;
}>;

type RowElement = ReactElement<{ children?: ReactNode }>;
type SectionElement = ReactElement<{ children?: ReactNode }>;

type TableRow = {
  key: string;
  cells: ReactNode[];
};

function compactChildren(children: ReactNode): ReactNode[] {
  return Children.toArray(children).filter(
    (child) => typeof child !== "string" || child.trim().length > 0,
  );
}

function getElementName(node: ReactNode): string | null {
  if (!isValidElement(node)) {
    return null;
  }

  return typeof node.type === "string" ? node.type : null;
}

function extractRows(children: ReactNode): RowElement[] {
  const rows: RowElement[] = [];

  for (const child of compactChildren(children)) {
    if (!isValidElement(child)) {
      continue;
    }

    const name = getElementName(child);
    if (name === "tr") {
      rows.push(child as RowElement);
      continue;
    }

    if (name === "thead" || name === "tbody") {
      const section = child as SectionElement;
      rows.push(...extractRows(section.props.children));
    }
  }

  return rows;
}

function extractCells(row: RowElement): ReactNode[] {
  return compactChildren(row.props.children)
    .filter((child) => {
      const name = getElementName(child);
      return name === "th" || name === "td";
    })
    .map((child) => (child as CellElement).props.children);
}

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

function buildColumns(headerCells: ReactNode[], bodyRows: TableRow[]): ColumnsType<TableRow> {
  const columnCount = Math.max(
    headerCells.length,
    ...bodyRows.map((row) => row.cells.length),
  );

  return Array.from({ length: columnCount }, (_, index) => {
    const title = headerCells[index] ?? `#${index + 1}`;
    const titleText = textFromNode(title).trim();

    return {
      title,
      dataIndex: ["cells", index],
      key: `column-${index}`,
      ellipsis: false,
      width: titleText.length <= 8 ? 160 : undefined,
    };
  });
}

export function MdxAntdTable({ children }: { children?: ReactNode }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) {
    // HTML 规范不允许 <table> 的直接子级是文本节点：只保留 thead/tbody/tr 元素，
    // 丢弃 MDX 源码换行产生的空白文本节点，避免 SSR 水合错误。
    const elements = compactChildren(children).filter((child) => isValidElement(child));
    return (
      <div className="docs-ant-table-wrapper">
        <table>{elements}</table>
      </div>
    );
  }

  const rows = extractRows(children);
  if (rows.length === 0) {
    return null;
  }

  const firstRowCells = extractCells(rows[0]);
  const firstRowIsHeader = compactChildren(rows[0].props.children).some(
    (child) => getElementName(child) === "th",
  );
  const headerCells = firstRowIsHeader ? firstRowCells : [];
  const dataRows = (firstRowIsHeader ? rows.slice(1) : rows).map((row, index) => ({
    key: `row-${index}`,
    cells: extractCells(row),
  }));
  const columns = buildColumns(headerCells, dataRows);

  return (
    <div className="docs-ant-table-wrapper">
      <Table<TableRow>
        columns={columns}
        dataSource={dataRows}
        pagination={false}
        rowKey="key"
        scroll={{ x: "max-content" }}
        size="middle"
      />
    </div>
  );
}
