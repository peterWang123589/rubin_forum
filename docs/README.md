
# Rubin Forum Monorepo

## Run
1. Install deps: `pnpm install` (offline cache if network restricted).
2. Frontend dev: `pnpm dev:frontend` -> http://localhost:5173
3. Backend scaffold: MySQL 127.0.0.1:3307 db rubin_forum user root pwd rubin. Start: `pnpm dev:backend` (after installing Nest deps).

## Theme
- Dark green cartoon palette: frog-dark #0d2b26, frog #1c5d4d, frog-light #49c39e, mint #9ef5d1, cream #f7fff5
- Rounded corners 18-24px, glow shadow.

## Mock data
- Located at `apps/frontend/src/mocks` (threads, comments, conversations, messages). Swap with real API later.

## Packages
- apps/frontend: Vue3 + Vite + Tailwind v4 + Pinia + Vue Router + Vitest.
- apps/backend: NestJS + TypeORM (skeleton only).
- packages/ui: shared cartoon-styled UI components.
- packages/utils: utilities + Vitest unit tests.
- packages/types: shared types.

## Auth (login/register)
- 后端：NestJS + TypeORM + JWT（access/refresh），用户表 users（email 唯一、username、password_hash）。
- 环境变量：见 `apps/backend/.env.example`，可将 `DB_SYNC=true` 用于开发建表。
- 前端：`/login`、`/register` 页面；Pinia + pinia-plugin-persistedstate 持久化 token；axios 拦截器自动携带/刷新 token。

## Posts (发布帖子)
- 实体：categories、tags、posts、post_tags（逻辑关联，不强外键）。
- 接口：/categories、/tags（列表/创建）；/posts（列表、详情、创建、更新，创建/更新需登录）；/upload（受登录保护，返回文件 URL）。
- 上传：优先配置 OSS（OSS_ENDPOINT/OSS_BUCKET/OSS_ACCESS_KEY/OSS_SECRET/OSS_REGION/OSS_BASE_URL），未配则本地存储 UPLOAD_DIR，访问前缀 FILE_BASE_URL。
- 前端：/post/create、/post/edit/:id 受保护；富文本编辑器（tiptap）左编辑右预览；分类选择、标签添加、封面/附件上传。
