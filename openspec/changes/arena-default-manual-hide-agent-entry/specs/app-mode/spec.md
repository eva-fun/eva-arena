## ADDED Requirements

### Requirement: Default Manual App Mode

在未通过 `VITE_APP_MODE`、URL 查询参数 `mode`、或主机名 `manual` 前缀显式指定模式时，应用 SHALL 以手动版（`manual`）作为默认模式。

#### Scenario: Plain hostname or localhost without query

- **WHEN** 运行时不存在有效的 `VITE_APP_MODE`
- **AND** URL 不含 `mode=agent` 或 `mode=manual`（或等价约定）
- **AND** 主机名不以 `manual` 为前缀（按现有检测逻辑）
- **THEN** `useAppMode()` 报告为手动模式
- **AND** 根路由渲染手动版 Arena（`ManualArenaPage`）

### Requirement: No Prominent Agent Mode Entry From Manual UI

在手动版主导航中，系统 SHALL NOT 展示用于切换到 Agent 版的 `ModeSwitcher`（或同等「切到 Agent」控件），以免普通用户误入 Agent 版。

#### Scenario: Manual navbar

- **WHEN** 用户处于手动版布局（如 `ManualNavbar`）
- **THEN** 导航栏中不出现可切换到 Agent 版的模式切换按钮
