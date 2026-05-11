## ADDED Requirements

### Requirement: PostCreateRulesIntroRoute

应用在用户 **于 `/create-agent`（或等价创建页）成功创建 Agent** 之后 SHALL 使用 `replace` 导航至专用规则介绍路由（实现中路径以代码为准，提案示例为 `/rules-intro`），该路由 SHALL 渲染**整页**规则介绍界面，而非在创建页上叠加模态框完成同一职责。

#### Scenario: CreateSuccessThenRulesPage

- **WHEN** 用户在创建页提交创建且 API 成功返回
- **THEN** 应用导航至规则介绍路由（`replace`）
- **AND** 创建页不再打开 `WelcomeOnboardingModal` 作为创建后唯一规则出口

### Requirement: RulesIntroPlaceholderAndContinue

规则介绍页 SHALL 包含一块 **主内容占位区**，用于后续嵌入规则讲解视频；当前版本 SHALL 以静态占位（占位图、简要文案或简化规则摘要）填充该区域，并在代码或设计稿层面标明为视频占位。

页面 SHALL 提供主操作 **Continue**（或产品确认的等价文案）。用户点击后 SHALL `replace` 导航至 Arena 根路径 `/`，并 SHALL 持久化「用户已完成该段引导」所需标记（与现有 `eva_welcome_seen` 行为对齐或抽取为共享常量，避免 Arena 再次展示与创建后规则完全重复的首次模态）。

#### Scenario: ContinueToArena

- **WHEN** 用户在规则介绍页点击 Continue
- **THEN** 应用导航至 `/`（`replace`）
- **AND** 写入预期的 localStorage（或后续统一配置存储）键值，使得用户不被错误重定向回创建页，且不与产品定义的「首次进入 Arena」逻辑冲突

### Requirement: PostCreateRulesIntroAuth

仅允许在符合应用认证策略的前提下访问规则介绍页：未满足登录要求时 SHALL 沿用项目既有重定向（登录页或首页），不在本 spec 中发明新的鉴权协议。

#### Scenario: UnauthenticatedAccess

- **WHEN** 未登录用户访问规则介绍路由
- **THEN** 应用按全局 auth 约定处理（例如重定向至登录或 `/`）

### Requirement: VideoReadinessExtensionPoint

主内容占位区的 DOM 结构与样式 SHALL 便于后续替换为 `<video>` 或受控视频组件（例如固定最大宽度、合理 `aspect-ratio` 或 16:9 容器），无需在本期实现播放、进度条或片源配置。

#### Scenario: FutureVideoDropIn

- **WHEN** 后续迭代将占位组件替换为视频组件
- **THEN** 路由、`Continue` 行为与持久化逻辑可保持不变，仅替换占位区实现
