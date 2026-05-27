import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "项目",
};

const projects = [
  {
    name: "Qexed",
    description: "基于 Rust 的 Minecraft Java Edition 服务端项目。",
    status: "官方项目",
    tags: ["Rust", "Minecraft", "Server"],
    githubUrl: "https://github.com/qexed/Qexed",
    docsUrl: "/docs",
  },
];

export default function SoftwarePage() {
  return (
    <div className="container py-5">
      <header className="mb-5">
        <h1 className="fw-bold">Qexed 项目</h1>
        <p className="text-secondary fs-5 mb-0">
          这里仅展示 一个普通的日志-Qexed 官方项目。
        </p>
      </header>

      <div className="row g-4">
        {projects.map((project) => (
          <div className="col-md-6" key={project.name}>
            <article className="h-100 border-0 shadow-sm bg-white rounded-2 p-4">
              <div className="mb-3">
                <h2 className="h4 mb-2">{project.name}</h2>
                <span className="badge text-bg-dark">{project.status}</span>
              </div>
              <p className="text-secondary">{project.description}</p>
              <div className="d-flex flex-wrap gap-2 mb-4">
                {project.tags.map((tag) => (
                  <span key={tag} className="badge text-bg-light border">
                    {tag}
                  </span>
                ))}
              </div>
              <div className="d-flex flex-wrap gap-2">
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-dark"
                >
                  查看源码
                </a>
                {project.docsUrl && (
                  <Link href={project.docsUrl} className="btn btn-outline-dark">
                    查看文档
                  </Link>
                )}
              </div>
            </article>
          </div>
        ))}
      </div>

      <section className="mt-4 border-0 shadow-sm bg-white rounded-2 p-4">
        <h2 className="h5">声明</h2>
        <p className="text-secondary mb-0">
          Minecraft 以及“我的世界”是 Mojang Synergies AB 的商标。Qexed 与 Mojang 官方无从属关系。
        </p>
      </section>
    </div>
  );
}
