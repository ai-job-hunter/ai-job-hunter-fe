# AI Job Hunter

> AI 求职助手（V1 粘贴 + AI；V2 平台半自动本机导入/复制；真站代发待授权）

**活规格（SDD）**：见 [`AGENTS.md`](./AGENTS.md)；宪法在 sibling 仓 `ai-job-hunter-be/specs/`（mission / tech-stack / roadmap）。

## [变更记录]
| 日期 | 版本 | 变更摘要 | 负责人 |
|---|---|---|-----|
| 2026-12-21 | v1.22 | 官网分屏登录：左右同一浅色底，表单去掉厚框 | orjrs |
| 2026-12-21 | v1.21 | 官网「开始使用」左右分屏，右侧直接登录/注册 | orjrs |
| 2026-12-19 | v1.20 | 岗位页：公开网站入口 + 官方公开接口自动查岗入库 | orjrs |
| 2026-12-15 | v1.19 | 全站页头横排：返回/标题/说明同一行，减少顶区占位 | orjrs |
| 2026-12-15 | v1.18 | 平台页表单横排：平台+连接按钮并排，label 与控件同行 | orjrs |
| 2026-12-14 | v1.17 | 平台页去 MOCK，改为 BOSS/猎聘本机工作区；全局字号密度收紧 | orjrs |
| 2026-12-14 | v1.16 | 顶栏：去掉导航「我的/设置」，改为头像账户菜单 | orjrs |
| 2026-12-14 | v1.15 | 升级 Nuxt 4.7.1：修复静态构建 `index.html` 被拼坏、页面底部露出 `g={public:...}` | orjrs |
| 2026-12-07 | v1.14 | `/` 公开官网；仪表盘迁 `/dashboard`；顶栏登录/退出图标 | orjrs |
| 2026-11-28 | v1.13 | 平台页：推进投递状态（UPDATE_APP_STATUS） | orjrs |
| 2026-11-28 | v1.12 | 指向 SDD：`AGENTS.md` + be `specs/` | orjrs |
| 2026-11-27 | v1.11 | README 对齐 V2 A～C 已落地；平台页风险说明 | orjrs |
| 2026-11-26 | v1.10 | e2e 覆盖导入会话；修复聊天框 placeholder | orjrs |
| 2026-11-26 | v1.9 | 平台 AI 推荐确认：记入会话并复制 | orjrs |
| 2026-11-26 | v1.8 | 平台页：AI 推荐回复确认后复制 | orjrs |
| 2026-11-26 | v1.7 | 平台页：粘贴聊天导入会话 | orjrs |
| 2026-11-26 | v1.6 | 平台页：标记已投递写入看板 | orjrs |
| 2026-11-26 | v1.5 | 平台页：草稿打招呼/回复确认后自动复制剪贴板 | orjrs |
| 2026-11-26 | v1.4 | 平台 MOCK 半自动页 `/platforms` | orjrs |
| 2026-11-26 | v1.3 | 资料页支持修改密码 | orjrs |
| 2026-11-26 | v1.2 | 投递看板支持时间线备注 | orjrs |
| 2026-11-26 | v1.1 | 升级 Nuxt 3 → 4.7；CI Node 22；`package.json` 声明 `type: module` | orjrs |
| 2026-11-23 | v1.0 | V1 说明书与范围说明 | orjrs |

## [变更] 官网分屏登录（2026-12-21）

- **变更原因**：首页「开始使用」整页跳到登录，离开官网，感觉像换了个站。随后用户要求右侧不要深色框。
- **变更后**：点「开始使用 / 注册账号 / 顶栏登录」仍停在官网，右侧（窄屏下方）出表单。左右同一浅色背景，登录区无玻璃外框。`/login`、`/register` 仍可直接打开。
- **包含代码**：`pages/index.vue`、`layouts/auth.vue`、`layouts/default.vue`、`components/AuthLoginForm.vue`、`components/AuthRegisterForm.vue`、`assets/css/main.css`、`e2e/auth.spec.ts`。

## [变更] 岗位页公开查岗（2026-12-19）

- **变更原因**：用户要在不登录招聘账号的前提下，能去公开网站搜，并能自动查官方公开岗位。
- **变更后**：`/jobs` 增加公开网站入口；可用 Greenhouse / Lever / Ashby / Remotive 官方接口查询并入库。不代登、不爬商业站。
- **包含代码**：`pages/jobs/index.vue`；后端 `PublicJobSearchService` 与 `/api/v1/jobs/public-search`、`/public-import`。

## [变更] 全站页头横排收紧（2026-12-15）

- **变更原因**：返回链接、标题、说明各占一行，详情页顶区过高。
- **变更后**：统一 `app-page-head`：返回 / 标题 / 说明尽量同一行；缩小标题字号与主区 padding。
- **包含代码**：`assets/css/main.css`、各业务 `pages/**`。

## [变更] 平台页表单横排收紧（2026-12-15）

- **变更原因**：平台下拉与连接按钮上下占行；label 与控件纵向堆叠浪费空间。
- **变更后**：平台+连接按钮同行；短字段 label 左、控件右；连接/动作等可并排两列；长文本仍上下排。
- **包含代码**：`pages/platforms/index.vue`、`e2e/platforms.spec.ts`。

## [变更] 平台去 MOCK + 字号收紧（2026-12-14）

- **变更原因**：用户不要 MOCK 演示连接；页面字号/按钮偏大。
- **变更后**：平台页选 BOSS / 猎聘创建本机半自动工作区（仍不代登）；全局 `app-*` 标题/正文/按钮改为 small～medium 密度。
- **包含代码**：`pages/platforms/index.vue`、`pages/dashboard.vue`、`assets/css/main.css`、`e2e/platforms.spec.ts`。

## [变更] 顶栏账户菜单（2026-12-14）

- **变更原因**：导航「我的」与右上角用户名重复；退出单独图标不直观。
- **变更后**：工作台导航去掉「我的」「设置」；已登录右上角头像+用户名，点击菜单含「我的资料 / 策略设置 / 退出」。
- **包含代码**：`layouts/default.vue`、`assets/css/main.css`、`e2e/auth.spec.ts`。

## [变更] 修复静态页底部露出 Nuxt 配置碎片（2026-12-14）

- **变更原因**：Nuxt 4.7.0 在 `ssr: false` 时会把 `/` 与 `/index.html` 并发写进同一文件，偶发把 `__NUXT__.config` 碎片拼到 `</html>` 之后，浏览器当成正文显示（如 `g={public:{apiBase:""},...}`）。
- **变更后**：升级 `nuxt@4.7.1`；`nitro.prerender.ignore` 跳过重复的 `/index.html`。
- **包含代码**：`package.json`、`package-lock.json`、`nuxt.config.ts`。

## [变更] 官网首页与顶栏登录/退出（2026-12-07）

- **变更原因**：进来应先见官网，而不是直接掉进仪表盘；右上角用图标登录/退出。
- **包含代码**：`pages/index.vue`、`pages/dashboard.vue`、`layouts/default.vue`、`useAuth`、`e2e/auth.spec.ts`。
- **约定**：登录/注册成功回 `/`；退出回 `/`；业务导航仅登录后、非首页显示。

## [变更] Nuxt 4 升级（2026-11-26）

- **变更原因**：Nuxt 3 进入维护末期；对齐官方 Node 22+ 与 Nuxt 4 默认行为。
- **包含代码**：`package.json` / lockfile、`nuxt.config.ts` `compatibilityDate`、CI `node-version: 22`。
- **不变**：页面功能与顶层目录结构（未强制迁入 `app/`）；`ssr: false` + `npm run generate` 静态托管。

## 项目简介

AI Job Hunter 帮你把求职材料管起来，并用 AI 分析简历、拆解 JD、写打招呼/回复、跟投递进度。  
**当前 V1 不做** 自动登录 BOSS、自动搜岗、自动发消息；岗位 JD 与聊天内容由你自己粘贴进来。

**已可用：**

- 📄 **简历**：上传 txt / PDF / Word，抽文本后 AI 分析与优化建议
- 💼 **岗位**：粘贴 JD → 关键词搜索（已入库）+ 资料/岗位建议 → 分析、匹配度、打招呼话术（可优先用默认模板）
- 💬 **沟通**：手动建对话、粘贴消息 → AI 推荐回复
- 📤 **投递**：标记已投递 + 看板改状态
- 📊 **统计**：今日/趋势/漏斗 + 周报
- ⚙️ **设置**：打招呼模板、黑名单（建岗时拦截）

**V2 已有（本机半自动）：** 平台页 BOSS / 猎聘工作区；粘贴 JD 导入；草稿/AI 推荐确认后复制并回填会话；标记投递；**推进投递看板细状态**；粘贴聊天导入。**不建**独立 `ai-job-hunter-agent` 仓。  
**尚未做：** 真实招聘站代登/代发（阶段 D，需官方授权）。

## [变更] 平台页风险说明（2026-11-27）

- **变更原因**：阶段 D 前先把「不代登、不存 Cookie」写进 UI，避免误用预期。
- **包含代码**：`pages/platforms/index.vue` 顶部边界提示；README 范围对齐 A～C。

## [变更] 平台草稿复制到剪贴板（2026-11-26）

- **变更原因**：阶段 C 小步，少粘贴摩擦，仍不代发。
- **包含代码**：`pages/platforms/index.vue`（`draftText` + confirm 写剪贴板）；`e2e/platforms.spec.ts`。
- **约定**：用户确认后复制；到招聘 App 自行粘贴。

## 技术架构

```
浏览器 → Nuxt 4 SPA → Spring Boot API → PostgreSQL / Redis
                         ↓
                   DeepSeek（Spring AI）
```

### 技术栈

| 模块 | 技术 | 说明 |
|-----|------|------|
| 前端 | Vue 3 + Nuxt 4 | SPA（`ssr: false`）；目录仍用 Nuxt 3 顶层布局（自动兼容） |
| 后端 | Spring Boot 4 + JDK 21 | 业务 API + Agent |
| 数据库 | PostgreSQL 18 | 业务数据 |
| 缓存 | Redis | 缓存等 |
| AI | DeepSeek（Spring AI） | 分析 / 话术 |

## 项目结构

```
ai-job-hunter/
├── ai-job-hunter-be/          # Java 后端 (Spring Boot)
├── ai-job-hunter-fe/          # Nuxt 4 前端 (Vue 3)
├── ai-job-hunter-agent/        # Python Agent (Playwright)
├── docker-compose.yml          # Docker 部署配置
└── docs/                      # 文档
```

## 快速开始

### 环境要求

- JDK 21+
- Node.js 22+（Nuxt 4 / CI / Docker 构建均按 22）
- Python 3.11+
- PostgreSQL 18+
- Redis 7+

### 1. 克隆项目

```bash
git clone <repository-url>
cd ai-job-hunter
```

### 2. 配置环境变量

```bash
cp .env.example .env
# 编辑 .env 文件，填入实际值
```

### 3. 启动基础设施

```bash
docker-compose up -d postgres redis
```

### 4. 启动后端

```bash
cd ai-job-hunter-be
./gradlew bootRun
```

### 5. 启动前端

```bash
cd ai-job-hunter-fe
npm install
npm run dev
```

本地开发：`API_BASE` 保持为空，请求走同源 `/api/*`，由 Nuxt vite 代理到 `http://127.0.0.1:8380`（与生产 Nginx 一致，后端不必开 CORS）。本机前端默认 `3300`。

**登录可用用户名或邮箱**（请求字段 `account`）。注册成功后会自动登录进首页；若自动登录失败会跳到登录页并预填邮箱。

登录后可用页面：

| 路径 | 功能 |
|------|------|
| `/` | 公开官网首页（品牌 + 开始使用 / 进入工作台；未登录点开始使用在右侧分屏登录；右上角登录/退出图标） |
| `/dashboard` | 登录后仪表盘（简历 / 岗位 / 沟通 / 投递入口） |
| `/resumes` | 简历上传 / 列表 / 删除（txt / PDF / Word 可抽文本） |
| `/resumes/:id` | 简历详情（解析 + AI 分析/优化建议） |
| `/jobs` | 粘贴 JD、关键词搜索与建议、列表；公开网站入口；官方公开接口自动查岗并入库（不登录招聘账号、不爬商业站） |
| `/jobs/:id` | 岗位详情：AI 分析、匹配、打招呼、标记投递 |
| `/conversations` | 手动创建与 HR 的对话 |
| `/conversations/:id` | 消息录入 + AI 推荐回复 |
| `/applications` | 投递看板（状态推进 + 时间线备注） |
| `/stats` | 今日概览 / 漏斗 / 趋势 / AI 周报 |
| `/settings` | 打招呼模板 + 黑名单 |
| `/platforms` | V2：BOSS/猎聘本机半自动 + 粘贴导入 + 话术复制 + 标记投递 + **推进投递状态**（不代登、不爬站） |
| `/profile` | 手机号、求职关键词、意向城市、**修改密码** |

登录/注册页与官网首页采用 **黛青水墨** 视觉 + **lonely √3** 品牌标（见 `public/logo.svg`）。顶栏右上角为登录/退出图标；工作台（`/dashboard` 等）使用同一套 `--ink-*` 纸面风格，样式类在 `assets/css/main.css` 的 `.app-*` / `.site-*`。

API 返回 **401/403**（token 失效）时会自动清空本地登录态并跳转登录页；请重新登录即可。

### 5.1 Playwright E2E（注册 / 登录）

```bash
cd ai-job-hunter-fe
npm install
npx playwright install chromium
# 先保证 ai-job-hunter-be 已起，且 FE 代理指向它（勿指到别的项目）
PLAYWRIGHT_BASE_URL=http://127.0.0.1:3010 npm run test:e2e
```

用例：
- `e2e/auth.spec.ts`：注册后自动进首页、邮箱/用户名登录、错误密码
- `e2e/jobs.spec.ts`：登录 → 粘贴 JD → 关键词搜索/清空 → 列表/详情（前后端打通）
- `e2e/resume-ai.spec.ts`：上传 txt → AI 分析
- `e2e/conversations.spec.ts`：创建对话 → 详情 → 投递看板
- `e2e/stats.spec.ts`：登录 → `/dashboard` 今日 → 统计页 → 设置模板/黑名单
- `e2e/profile.spec.ts`：资料保存 + 改密码错误旧密提示
- `e2e/platforms.spec.ts`：MOCK → 导入 JD / 草稿复制 / 导入会话 / 标记投递

策略与 CI 门禁见后端 `docs/09-TEST-STRATEGY.md` §1.3。每个功能本地须 `*LiveIT` + `npm run test:e2e` 通过后再开下一任务。

### 6. Python Agent（V2，当前不要启）

V1 **没有** BOSS 浏览器自动化。`ai-job-hunter-agent` 仓库若存在，仅作后续规划，本地求职流程不依赖它。

## 生产部署（方案 A，对齐 cogniforge-web）

```
浏览器 → Traefik(Host=DOMAIN) → frontend:80（Nginx）
                                    ├─ /health → 200 ok（compose healthcheck）
                                    ├─ /api/*  → ai-job-hunter-be:8080（保留完整路径）
                                    └─ /*      → SPA 静态文件
```

| 文件 | 作用 |
|------|------|
| `Dockerfile` | 构建时 `API_BASE=` 写入静态产物；运行阶段 Nginx 托管 |
| `nginx.conf` | 同源反代 `/api/`、精确 `/health`、gzip、长连接超时 |
| `docker-compose.yml` | 服务名 `ai-job-hunter-fe`；Traefik 端口 **80** + `Host(\`${DOMAIN}\`)` |

**502 Bad Gateway**：多半是服务器 compose 仍写端口 **3000**（旧 Node），而新镜像是 Nginx **80**。CD 不覆盖远程 compose，需人工改后 `docker compose up -d --force-recreate ai-job-hunter-fe`。

**CD `ssh: handshake failed: EOF`**：不是远程 `script` 的问题（握手成功前脚本不会执行）。核对 Secrets 的主机/端口/用户与服务器 sshd/防火墙；详见后端 `docs/10-DEPLOYMENT.md` Q0。FE `cd.yml` 已：解析 SSH 端口默认 22、握手 timeout 60s；连上后先 `cd "$DEPLOY_PATH"` 再写 `UPGRADE_LOG.md` / `docker compose`。

**浏览器显示「危险」**：证书往往正常（Let's Encrypt）；常见是 SPA 写了 `try_files $uri $uri/`，Nginx 补斜杠 301 在 Traefik 后写成 `http://...`。正确写法：`try_files $uri /index.html`（不要 `$uri/`）。

**Chrome「不安全」但 Safari/无痕正常**：多半是普通窗口站点缓存；清该站数据即可，服务端一般不用为这个加 HSTS。

域名打不开时优先查：`.env` 的 `DOMAIN`、前端是否 `healthy`、Traefik 是否指到 80。

## 文档

- **活规格**：sibling 仓 `ai-job-hunter-be/specs/`（见本仓 `AGENTS.md`）
- **仍维护**：be `docs/09-TEST-STRATEGY.md`、`docs/10-DEPLOYMENT.md`
- **归档参考**：be `docs/01`～`08`、`11`、`12`（非 SDD，不为新功能改）

## 开发指南

### 代码规范

- 遵循各语言/框架的最佳实践
- 使用 TypeScript (前端)
- 使用 JPA/Hibernate (后端)
- 使用 Playwright (Python Agent)

### Git 提交规范

使用 Conventional Commits：

```bash
feat: 新功能
fix: 修复
refactor: 重构
docs: 文档
test: 测试
chore: 任务
```

## License

MIT License
