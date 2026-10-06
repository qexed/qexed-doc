# syntax=docker/dockerfile:1
# qexed-doc 站点镜像：Next.js 静态导出 + nginx 托管。
# 构建上下文必须是 qexed-v6-doc 仓库根目录：
#   docker build -t qexed-doc:dev .
# 本机开发自测：
#   docker run --rm -p 8080:80 qexed-doc:dev

# ---------- deps：只装依赖，lockfile 变化才失效 ----------
FROM node:22-bookworm-slim AS deps
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,id=pnpm,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile

# ---------- build：stage -> next build -> restore -> merge-frozen ----------
FROM node:22-bookworm-slim AS build
WORKDIR /app
RUN corepack enable
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN pnpm build
# 本地/CI 没有旧版产物时显式声明空目录，merge-frozen 脚本按环境变量短路
ENV PREVIOUS_DOCS_OUT=/previous-out
RUN mkdir -p /previous-out/docs/config

# ---------- runtime：nginx 托管纯静态产物 ----------
FROM nginx:1.27-alpine AS runtime
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/out /usr/share/nginx/html
EXPOSE 80
