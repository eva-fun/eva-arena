## 1. Hook 与布局

- [x] 1.1 `use-agent-check.ts`：`UseAgentCheckReturn` 增加 `isFetched` 并在 return 中透出
- [x] 1.2 新增 `require-avatar-layout.tsx`：`useAgentCheck` + 加载/重定向前占位 UI
- [x] 1.3 `components/auth/index.ts` 导出 `RequireAvatarLayout`

## 2. 路由

- [x] 2.1 `App.tsx`：`ManualRoutes` / `AgentRoutes` 使用嵌套路由；`/join`、`/create-agent` 同级且不在 `RequireAvatarLayout` 子树
- [x] 2.2 `AgentRoutes` 的 `/create-agent` 改为 `ManualCreateAgentPage`（或抽共享页），移除对完整 `CreateAgentPage` 的默认依赖

## 3. 创建页与导航

- [x] 3.1 `manual-create-agent.tsx`：标题/副标题/错误文案/成功 `navigate(..., { replace: true })`；提交按钮文案 CREATE AVATAR
- [x] 3.2 `manual-navbar.tsx`：导航项「Create Agent」→「Create Avatar」
- [x] 3.3 `step-name-avatar.tsx`：表单标签「Agent Name」→「Avatar Name」（或等价英文）

## 4. 其它用户可见文案

- [x] 4.1 `auth-guard.tsx`：加载文案与 Avatar 一致
- [x] 4.2 `create-agent-card.tsx`：标题/描述/按钮改为 Avatar
- [x] 4.3 `guided-tour.tsx`：涉及「创建 Agent」的 step 文案改为 Avatar

## 5. 验证

- [ ] 5.1 无 Agent：访问 `/`、`/leaderboard`、`/history`、`/my-agent`（Agent 树）→ `replace` 到 `/create-agent`
- [ ] 5.2 `/join?ref=` → 写入 referral 后跳 `/` → 再进 `/create-agent`
- [ ] 5.3 创建成功 → `/` 且不再被重定向回创建页
- [ ] 5.4 已有 Agent：上述路由正常进入，无拦截
