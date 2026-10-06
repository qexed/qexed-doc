"use client";
import { useEffect, useMemo, useState } from "react";
import { Table, Input, Typography } from "antd";
import { isTauri } from "@tauri-apps/api/core";
import type { ColumnsType } from "antd/es/table";

// 节点状态（仅客户端下用于着色）
export type DocStatus =
  | "warn"     // 黄色：警告
  | "danger"   // 红色：危险
  | "new"      // 绿色：新字段
  | "missing"; // 灰色：文件未创建，但协议有

// 文档树节点
export type DocNode = {
  /** 唯一标识，通常用相对路径 */
  id: string;
  /** 展示名称 */
  name: string;
  /** 节点类型：文件夹或文档 */
  type: "folder" | "file";
  /** 状态（客户端下着色），未设置表示无特殊情况 */
  status?: DocStatus;
  /** 子节点，仅 folder 有 */
  children?: DocNode[];
};

export type DocTree = DocNode;

type Props = {
  /** 文档树（多根，例如多个顶层文件夹/文档） */
  fileTree: DocNode[];
};

type Row = {
  key: string;
  /** 文件相对路径（真实值，用于跳转） */
  path: string;
  /** 显示用路径（file 类型会补 .toml） */
  displayPath: string;
  name: string;
  type: DocNode["type"];
  status?: DocStatus;
};

// 状态 → 颜色映射
const STATUS_COLOR: Record<DocStatus, string> = {
  warn: "#faad14",
  danger: "#ff4d4f",
  new: "#52c41a",
  missing: "#bfbfbf",
};

export default function ConfigAppList({ fileTree }: Props) {
  const [keyword, setKeyword] = useState("");
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(isTauri());
  }, []);

  const dataSource: Row[] = useMemo(
    () =>
      fileTree.map((node) => ({
        key: node.id,
        path: node.id,
        // file 类型展示时补 .toml，folder 保持原样
        displayPath: node.type === "file" ? `${node.id}.toml` : node.id,
        name: node.name,
        type: node.type,
        status: node.status,
      })),
    [fileTree]
  );

  // 关键字过滤（路径同时匹配原始路径与展示路径）
  const filtered = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    if (!kw) return dataSource;
    return dataSource.filter(
      (r) =>
        r.name.toLowerCase().includes(kw) ||
        r.path.toLowerCase().includes(kw) ||
        r.displayPath.toLowerCase().includes(kw)
    );
  }, [dataSource, keyword]);


  const columns: ColumnsType<Row> = [
    {
      title: "名称",
      dataIndex: "name",
      key: "name",
      render: (name: string, record: Row) => {
        const color =
          isClient && record.status ? STATUS_COLOR[record.status] : undefined;
        return (
          <Typography.Link
            href={`./${record.path}`}
            style={{ color }}
          >
            {name}
          </Typography.Link>
        );
      },
    },
    {
      title: "文件路径",
      dataIndex: "displayPath",
      key: "displayPath",
    },
  ];

  return (
    <>
      <Input.Search
        placeholder="搜索名称 / 路径"
        allowClear
        value={keyword}
        onChange={(e) => setKeyword(e.target.value)}
        style={{ marginBottom: 12, maxWidth: 320 }}
      />
      <Table
        rowKey="key"
        dataSource={filtered}
        columns={columns}
        pagination={false}
      />
    </>
  );
}