## 1. 默认手动模式

- [x] 1.1 更新 `src/contexts/app-mode.tsx`：`detectAppMode()` 在无 env、无 query、非 `manual` 主机前缀时默认返回 `manual`
- [x] 1.2 核对本地开发：`localhost` 无 `?mode=` 时进入 `ManualRoutes` 与 `ManualNavbar`
- [x] 1.3 文档或注释说明：生产 Agent 站点需显式 `VITE_APP_MODE=agent`（或既有子域策略）

## 2. 隐藏 Agent 版 UI 入口

- [x] 2.1 从 `src/components/manual/manual-navbar.tsx` 移除 `ModeSwitcher`（或经 feature flag 默认关闭）
- [ ] 2.2（按产品定稿）决定是否同步移除 `src/components/navbar.tsx` 中的 `ModeSwitcher`

## 3. 回归验证

- [ ] 3.1 手动版：首页 `/` 为 `ManualArenaPage`，导航无「切到 Agent」按钮
- [ ] 3.2 仍可通过 `?mode=agent`（本地）或 `VITE_APP_MODE=agent` 构建验证 Agent 版路由与页面可访问
- [ ] 3.3 `manual.*` 子域与现有行为一致
