import type { Metadata } from "next";
import { Button, Container } from "react-bootstrap";

export const metadata: Metadata = {
  title: "发布记录",
};

export default function LogsPage() {
  return (
    <Container className="py-5">
      <header className="mb-4">
        <h1 className="fw-bold">发布记录</h1>
        <p className="text-secondary fs-5 mb-0">
          Qexed 的正式版本以 GitHub Releases 为准。
        </p>
      </header>

      <div className="release-list">
        <div className="release-item">
          <h2 className="h4">GitHub Releases</h2>
          <p className="text-secondary">
            查看 Qexed 主仓库中的二进制包、源码归档和版本说明。
          </p>
          <Button
            href="https://github.com/qexed/Qexed/releases"
            target="_blank"
            rel="noopener noreferrer"
            variant="dark"
          >
            打开 Releases
          </Button>
        </div>
      </div>
    </Container>
  );
}
