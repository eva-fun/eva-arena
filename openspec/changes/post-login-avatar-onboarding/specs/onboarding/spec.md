## ADDED Requirements

### Requirement: PostLoginAvatarRedirect

已认证用户 SHALL 在至少完成一次「我的 agents」列表拉取且列表为空时，被重定向至 `/create-agent`（`replace`），除非当前路径以 `/create-agent` 为前缀（避免重定向循环）。

`/join` SHALL NOT 依赖 `skipPaths` 包含 `/join`：通过路由配置使 `/join` 不作为 `RequireAvatarLayout` 的子路由，从而先执行 referral 再进入受检路由。

#### Scenario: NoAvatarOnArena

- **WHEN** 用户已登录且 agents 列表为空
- **AND** 用户访问 `/`（或任意包在 `RequireAvatarLayout` 下的路径）
- **THEN** 应用导航至 `/create-agent`（replace）

#### Scenario: CreateAvatarThenArena

- **WHEN** 用户在 `/create-agent` 成功创建
- **THEN** 应用导航至 `/`（replace）
- **AND** 用户不再被重定向回 `/create-agent`

### Requirement: AvatarFirstCopy

面向用户的创建引导文案 SHALL 使用「Avatar」表述（导航、创建页、空状态卡片、引导 tour、加载提示等），不要求更改后端 API 或内部类型名 `agent`。
