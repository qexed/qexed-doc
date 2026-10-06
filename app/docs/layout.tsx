import type { Metadata } from "next";
import { Container } from "react-bootstrap";
import DocsBreadcrumb from "./DocsBreadcrumb";
import EditPageLink from "./EditPageLink";
import DocsConfigVersionSwitcher from "./DocsConfigVersionSwitcher";
import DocsPlaceholderVersionSwitcher from "./DocsPlaceholderVersionSwitcher";
import DocsPluginApiVersionSwitcher from "./DocsPluginApiVersionSwitcher";
import DocsSidebar from "./DocsSidebar";
import DocsScrollReset from "./DocsScrollReset";

export const metadata: Metadata = {
  title: "文档",
};

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <Container>
      <div className="docs-shell">
        <DocsSidebar />
        <article className="docs-article">
          <DocsScrollReset />
          <DocsBreadcrumb />
          <DocsConfigVersionSwitcher />
          <DocsPlaceholderVersionSwitcher />
          <DocsPluginApiVersionSwitcher />
          {children}
          <EditPageLink />
        </article>
      </div>
    </Container>
  );
}
