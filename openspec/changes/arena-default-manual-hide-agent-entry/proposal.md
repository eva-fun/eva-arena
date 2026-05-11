# Change: Arena 默认手动版并隐藏 Agent 版入口

## Why

当前同一套前端通过子域、`VITE_APP_MODE` 或本地 `?mode=` 区分 Agent 自动交易版与手动下单版；导航栏中的 `ModeSwitcher` 对普通用户暴露了「切换到 Agent 版」的入口。产品希望 **默认进入手动版体验**，并 **不在 UI 上提供明显的 Agent 版切换入口**，以降低误切版本带来的困惑，同时保留必要时通过配置或直达 URL 访问 Agent 版的能力（供运维或少数场景使用）。

## What Changes

1. **默认应用模式为手动版**
   - 调整 `detectAppMode()` 的回落逻辑：在未命中 `VITE_APP_MODE`、`?mode=`、`manual` 主机名前缀等显式配置时，默认返回 `manual` 而非 `agent`。
   - 若生产环境仍采用「`arena.*` 部署 Agent 版、`manual.*` 部署手动版」的双域策略，需在部署层为 Agent 域显式设置 `VITE_APP_MODE=agent`（或保留子域/查询参数约定），避免该默认变更误切生产 Agent 站点行为。

2. **隐藏 Agent 版入口（UI）**
   - 从手动版导航（如 `ManualNavbar`）中移除或不再渲染 `ModeSwitcher`，使用户无法从主导航一键切到 Agent 版。
   - Agent 版导航（`Navbar`）是否保留切回手动版的开关：建议与产品一致——若「仅隐藏进入 Agent 的入口」，可只改手动侧；若双向都隐藏，则两处均移除 `ModeSwitcher`，仅保留环境变量/子域/直达路由区分。

## Impact

- Affected specs: `app-mode`（见 `specs/app-mode/spec.md`）
- Affected code:
  - `src/contexts/app-mode.tsx` — 默认模式与注释/文档对齐
  - `src/components/manual/manual-navbar.tsx` — 移除或条件隐藏 `ModeSwitcher`
  - （可选）`src/components/navbar.tsx` — 与产品对齐后是否移除 `ModeSwitcher`
  - 部署说明：Agent 专用域名的 `VITE_APP_MODE` / 构建参数
