/** localStorage: 已看过欢迎/规则，与 `useFirstVisit` 一致 */
export const EVA_WELCOME_SEEN_KEY = "eva_welcome_seen";

/**
 * sessionStorage: 创建 Avatar 请求进行中，避免列表刷新后 `hasAgent` 为真时
 * 创建页先 `<Navigate to="/" />` 抢在 `navigate("/rules-intro")` 之前执行。
 */
export const EVA_AVATAR_CREATE_FLOW_KEY = "eva_avatar_create_flow";

/**
 * sessionStorage: 用户完成创建链进入 Arena 后应拉起一次新手引导（与 `location.state.fromCreateAgent` 互补，避免丢 state）。
 */
export const EVA_PENDING_ARENA_TOUR_KEY = "eva_pending_arena_tour";
