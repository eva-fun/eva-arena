# Change: 登录后强引导创建 Avatar（仅名称与头像）

## Why

新用户登录后应被引导完成「显示身份」创建（平台仍对应一条 Agent 记录），避免无身份进入 Arena/排行榜等页面。产品措辞统一为 **Avatar**；策略使用平台默认模板，用户仅填写名称与头像。创建成功后进入 Arena（`/`）。

## What Changes

1. **路由与布局**（[`src/App.tsx`](src/App.tsx)）
   - `/join` 保持独立首条路由（ReferralRedirect），**不在**强引导布局内。
   - `/create-agent` 独立路由，渲染共享的简化创建页（与当前 [`manual-create-agent.tsx`](src/pages/manual-create-agent.tsx) 同逻辑），**不在**强引导布局内。
   - 其余需登录页面包在 `AlphaGuard` → **`RequireAvatarLayout`**（新组件）→ `Outlet` 下。
2. **`RequireAvatarLayout`**（新文件 [`src/components/auth/require-avatar-layout.tsx`](src/components/auth/require-avatar-layout.tsx)）
   - 使用 [`useAgentCheck`](src/hooks/use-agent-check.ts)，`skipPaths` **仅** `["/create-agent"]`；无 Agent 时 `replace` 到 `/create-agent`。
   - 在列表加载完成且无 Agent 时展示过渡态，避免 Arena 闪一帧。
3. **`useAgentCheck`**：返回值增加 `isFetched`，供布局判断「可重定向」。
4. **Agent 模式**：`/create-agent` 与手动版共用简化页；原 [`create-agent.tsx`](src/pages/create-agent.tsx) 默认入口移除（文件可保留供后续「高级」入口另议）。
5. **文案**：导航、创建页、[`create-agent-card`](src/components/arena/create-agent-card.tsx)、[`guided-tour`](src/components/arena/guided-tour.tsx)、[`auth-guard`](src/components/auth/auth-guard.tsx) 加载文案等面向用户处改为 Avatar 表述；[`StepNameAvatar`](src/components/agent/steps/step-name-avatar.tsx) 名称字段标签与提交按钮与 Avatar 对齐。
6. **创建成功**：[`navigate("/", { replace: true, state: … })`](src/pages/manual-create-agent.tsx) 使用 `replace`。

## Impact

- Affected specs: `onboarding`（见 `specs/onboarding/spec.md`）
- Affected code: `App.tsx`, `hooks/use-agent-check.ts`, `components/auth/*`, `pages/manual-create-agent.tsx`, `components/manual/manual-navbar.tsx`, `components/arena/create-agent-card.tsx`, `components/arena/guided-tour.tsx`, `components/agent/steps/step-name-avatar.tsx`
