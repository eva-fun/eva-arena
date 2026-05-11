## 1. 路由与页面骨架

- [x] 1.1 在 `App.tsx`（Manual / Agent 路由树视需要）注册新路由，例如 `/rules-intro`，懒加载或同步引入新页面组件
- [x] 1.2 新建规则介绍页组件：布局占位（主媒体区 + 标题/副文案可选）、`Continue` 按钮；主媒体区加注释说明后续替换为视频

## 2. 创建成功动线

- [x] 2.1 `manual-create-agent.tsx`：创建成功后 `replace` 到 `/rules-intro`（可带 `state` 标记来源，便于埋点）
- [x] 2.2 移除或关闭创建成功时对 `WelcomeOnboardingModal` 的打开逻辑，避免与全屏规则页重复

## 3. 继续进入 Arena 与持久化

- [x] 3.1 规则页点击 `Continue`：`navigate("/", { replace: true })`，并设置 `localStorage`（与现有 `eva_welcome_seen` 策略对齐或统一常量）
- [x] 3.2 确认进入 `/` 后不再被 `RequireAvatarLayout` 打回创建页；必要时在 `skipPaths` 中排除本页（通常不需要，因已有 Agent）

## 4. 边界与体验

- [x] 4.1 未登录访问 `/rules-intro`：重定向登录或回首页（与项目现有 auth 行为一致）
- [ ] 4.2（可选）直接深链打开 `/rules-intro` 且无「刚创建」上下文时的展示策略：仍显示占位 + Continue，或重定向 `/`（在实现中选一种并在 spec 中固定）

## 5. 验证

- [ ] 5.1 完整路径：创建成功 → 规则页 → Continue → Arena，无重复弹层
- [ ] 5.2 刷新规则页：在未点 Continue 前仍应停留在规则页（或按 4.2 约定）
- [x] 5.3 构建与类型检查通过
