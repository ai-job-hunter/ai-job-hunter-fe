# AGENTS — ai-job-hunter-fe

本仓是 AI Job Hunter **前端**（Nuxt 4 SPA）。

## 活规格在哪

工作区 **没有** 独立 `*-docs` 仓；宪法三件套与 feature 规格集中在后端仓：

1. `../ai-job-hunter-be/specs/mission.md`
2. `../ai-job-hunter-be/specs/tech-stack.md`（FE UI 红线见 §2.1；类名在本仓 `assets/css/main.css`）
3. `../ai-job-hunter-be/specs/roadmap.md`
4. 流程：`../ai-job-hunter-be/specs/method.md`（全局默认见 `~/.cursor/rules/sdd-development.mdc`）

入口说明：`../ai-job-hunter-be/AGENTS.md`。

## 规则

- **有行为变更**（含页面流程）：先挂 be 仓 `specs/roadmap.md`，再写 be 仓 `specs/YYYY-MM-DD-<slug>/` 三件套，确认后再改本仓代码。
- **旧 be `docs/` 不算 SDD**：只作归档参考；冲突以 `specs/` + 代码为准。
- 用户说明书以**本仓 `README.md`** 为准。
- 小修可跳过 feature spec；提交说明只给文本，除非用户当次要求 commit。
