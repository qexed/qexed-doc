import Image from "next/image";
import { Badge, Button, Col, Container, Row } from "react-bootstrap";
import {
  Book,
  BoxArrowUpRight,
  Cpu,
  Github,
  Puzzle,
  ShieldCheck,
  Terminal,
} from "react-bootstrap-icons";
import { DocsLocale, getDocsHomeHref } from "@/lib/docs";
import RoadmapTimeline from "./components/RoadmapTimeline";

const content = {
  "zh-CN": {
    badge: "一个普通的日志-Qexed 官方网站",
    title: "一个普通的日志-Qexed 官方网站",
    copy: "Qexed 是基于 Rust 的 Minecraft Java Edition 服务端项目。",
    docsCta: "进入文档",
    features: [
      {
        title: "Rust 核心",
        description: "以 Rust 实现服务端核心，优先关注性能、可靠性与明确的模块边界。",
        icon: Cpu,
      },
      {
        title: "现代服务端",
        description: "围绕 Minecraft Java Edition 服务端场景设计，避免引入无关运行时。",
        icon: Terminal,
      },
      {
        title: "模块化设计",
        description: "服务、配置和网络层保持清晰职责，便于逐步扩展与维护。",
        icon: Puzzle,
      },
      {
        title: "安全默认值",
        description: "通过类型系统和显式错误处理降低运行时不确定性。",
        icon: ShieldCheck,
      },
    ],
    projectTitle: "项目定位",
    projectCopy:
      "因土豆服务器性能原因，没钱租服务器，只能搞优化了。",
    languageLabel: "语言",
    projectTypeLabel: "项目类型",
    projectType: "Minecraft 服务端",
    sourceLabel: "源码",
    sourceText: "GitHub",
    visualText: "Rust 驱动的服务端实现",
  },
  en: {
    badge: "Qexed Official Site",
    title: "Qexed Official Site",
    copy: "Qexed is a Rust-based Minecraft Java Edition server project focused on high performance and maintainable server capabilities through a clear architecture.",
    docsCta: "Read Docs",
    features: [
      {
        title: "Rust Core",
        description: "The server core is implemented in Rust, with performance, reliability, and clear module boundaries as priorities.",
        icon: Cpu,
      },
      {
        title: "Modern Server",
        description: "Designed around Minecraft Java Edition server workloads without unrelated runtimes.",
        icon: Terminal,
      },
      {
        title: "Modular Design",
        description: "Services, configuration, and networking keep focused responsibilities for gradual extension and maintenance.",
        icon: Puzzle,
      },
      {
        title: "Secure Defaults",
        description: "Rust's type system and explicit error handling reduce runtime uncertainty.",
        icon: ShieldCheck,
      },
    ],
    projectTitle: "Site Scope",
    projectCopy:
      "The Qexed official site focuses on documentation and project information. Content is written as local MDX in the repository and statically generated for doc.qexed.com.",
    languageLabel: "Language",
    projectTypeLabel: "Project Type",
    projectType: "Minecraft Server",
    sourceLabel: "Source",
    sourceText: "GitHub",
    visualText: "Rust-powered server implementation",
  },
} satisfies Record<DocsLocale, {
  badge: string;
  title: string;
  copy: string;
  docsCta: string;
  features: Array<{
    title: string;
    description: string;
    icon: typeof Cpu;
  }>;
  projectTitle: string;
  projectCopy: string;
  languageLabel: string;
  projectTypeLabel: string;
  projectType: string;
  sourceLabel: string;
  sourceText: string;
  visualText: string;
}>;

export default function HomePage({ locale }: { locale: DocsLocale }) {
  const page = content[locale];

  return (
    <>
      <section className="hero-section">
        <Container>
          <Row className="align-items-center g-5">
            <Col lg={7}>
              <Badge bg="dark" className="mb-3">
                {page.badge}
              </Badge>
              <h1 className="hero-title">{page.title}</h1>
              <p className="hero-copy">{page.copy}</p>
              <div className="d-flex flex-wrap gap-3">
                <Button href={getDocsHomeHref(locale)} variant="dark" size="lg" className="d-inline-flex align-items-center gap-2">
                  <Book size={18} />
                  {page.docsCta}
                </Button>
                <Button
                  href="https://github.com/qexed/Qexed"
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="outline-dark"
                  size="lg"
                  className="d-inline-flex align-items-center gap-2"
                >
                  <Github size={18} />
                  GitHub
                </Button>
              </div>
            </Col>
            <Col lg={5}>
              <div className="hero-visual">
                <Image src="/image/qexed-logo.png" alt="Qexed Logo" width={260} height={260} priority />
                <div>
                  <span className="visual-label">Qexed</span>
                  <strong>{page.visualText}</strong>
                  <small>doc.qexed.com</small>
                </div>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      <section className="section-band">
        <Container>
          <Row className="g-4">
            {page.features.map((feature) => {
              const Icon = feature.icon;

              return (
                <Col md={6} lg={3} key={feature.title}>
                  <div className="feature-tile">
                    <Icon size={24} />
                    <h2>{feature.title}</h2>
                    <p>{feature.description}</p>
                  </div>
                </Col>
              );
            })}
          </Row>
        </Container>
      </section>

      <RoadmapTimeline locale={locale} />

      <section className="project-section">
        <Container>
          <Row className="g-4 align-items-start">
            <Col lg={7}>
              <h2>{page.projectTitle}</h2>
              <p>{page.projectCopy}</p>
            </Col>
            <Col lg={5}>
              <div className="info-panel">
                <div className="d-flex justify-content-between border-bottom pb-2 mb-2">
                  <span>{page.languageLabel}</span>
                  <strong>Rust</strong>
                </div>
                <div className="d-flex justify-content-between border-bottom pb-2 mb-2">
                  <span>{page.projectTypeLabel}</span>
                  <strong>{page.projectType}</strong>
                </div>
                <div className="d-flex justify-content-between">
                  <span>{page.sourceLabel}</span>
                  <a
                    href="https://github.com/qexed/Qexed"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="d-inline-flex align-items-center gap-1"
                  >
                    {page.sourceText} <BoxArrowUpRight size={14} />
                  </a>
                </div>
              </div>
            </Col>
          </Row>
        </Container>
      </section>
    </>
  );
}
