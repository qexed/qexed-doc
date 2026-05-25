import Link from "next/link";

export default function NotFound() {
  return (
    <div className="not-found-page">
      <div className="text-center">
        <p className="text-secondary mb-2">404</p>
        <h1 className="fw-bold mb-3">页面不存在</h1>
        <p className="text-secondary mb-4">
          该地址不属于 Qexed 官方网站的当前内容。
        </p>
        <Link href="/" className="btn btn-dark">
          返回首页
        </Link>
      </div>
    </div>
  );
}
