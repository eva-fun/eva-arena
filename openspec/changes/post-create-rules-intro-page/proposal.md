# Change: Agent 创建后进入规则介绍页（视频占位，继续进入 Arena）

## Why

创建 Agent（Avatar）成功后，用户需要先了解 Arena 规则再进入主界面。当前在创建成功后用 `WelcomeOnboardingModal` 弹层承载规则说明，与「独立一页、可全屏展示」的演进方向不一致。产品后续将用**视频**替代文字规则介绍；本期先提供**占位布局**与明确动线：**继续**后进入 Arena（`/`），并完成「已看过规则引导」的持久化，避免与后续视频能力重复造路由。

## What Changes

1. **新增独立路由（示例路径：`/rules-intro`，实现时可微调命名）**
   - 需登录；用户已成功创建至少一条 Agent 后从创建页进入（详见 spec）。
   - 页面为全屏或主内容区布局（与创建页视觉体系一致），**非**弹层。

2. **规则介绍区（占位）**
   - 预留主媒体区域（比例/最大宽度与后续 `<video>` 或嵌入播放器对齐），当前用静态占位（文案、示意图或简化版规则摘要均可），明确标注或代码注释为 **video placeholder**。
   - 底部或显著位置提供主按钮 **Continue**（或等价英文），点击后 `replace` 到 `/`，并写入与现有行为一致的「已看过欢迎/规则」标记（如沿用或对齐 `eva_welcome_seen`，避免 Arena 再次弹出同类首次引导）。

3. **创建成功后的导航**
   - [`manual-create-agent.tsx`](src/pages/manual-create-agent.tsx)（及若存在的其它创建成功出口）：创建成功后改为 `navigate("/rules-intro", { replace: true, state: … })`，**不再**在创建页挂载「创建后规则」弹层（可移除对应 `WelcomeOnboardingModal` 状态或仅保留 Arena 首访等非创建链路用法）。

4. **与现有 `WelcomeOnboardingModal` 的关系**
   - Arena 首页「首次访问」弹窗可保留或后续合并，本变更以 **创建后必经规则页** 为主；避免同一用户连续看到两套完全重复的长规则（实现时在 spec 中约定优先级或去重条件）。

## Impact

- Affected specs: `onboarding`（本变更 `specs/onboarding/spec.md`）
- Affected code（预期）：`App.tsx` 路由、`manual-create-agent.tsx`、新建页面组件（如 `pages/post-create-rules-intro.tsx`）、可能与 `welcome-onboarding-modal.tsx` / `arena.tsx` 的首次访问逻辑共享常量或 localStorage key

## Non-Goals（本期不做）

- 实际上线规则讲解视频、CDN、多语言音轨。
- 修改后端创建 Agent API。
