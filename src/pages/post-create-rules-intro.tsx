import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { EvaButton } from "@/components/ui";
import {
  EVA_AVATAR_CREATE_FLOW_KEY,
  EVA_PENDING_ARENA_TOUR_KEY,
  EVA_WELCOME_SEEN_KEY,
} from "@/constants/onboarding-storage";
import { trackPageView, trackRulesIntroContinue } from "@/services/analytics";

/**
 * 创建 Avatar 成功后的全屏规则介绍页。
 * 主内容区为视频占位（后续替换为 `<video>` 或嵌入播放器）。
 */
export default function PostCreateRulesIntroPage() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    sessionStorage.removeItem(EVA_AVATAR_CREATE_FLOW_KEY);
  }, []);

  useEffect(() => {
    trackPageView({ page_name: "rules_intro" });
  }, []);

  const handleContinue = () => {
    const fromCreateAgent =
      (location.state as { fromCreateAgent?: boolean })?.fromCreateAgent ===
      true;
    trackRulesIntroContinue({ from_create_agent: fromCreateAgent });
    localStorage.setItem(EVA_WELCOME_SEEN_KEY, "true");
    sessionStorage.setItem(EVA_PENDING_ARENA_TOUR_KEY, "1");
    navigate("/", { replace: true, state: { fromCreateAgent: true } });
  };

  return (
    <div className="relative min-h-screen bg-eva-dark">
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute inset-0 cyber-grid-bg cyber-grid-anim" />
        <div className="cyber-grid-fade-mask" />
        <div className="cyber-scan-line-global" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-8 px-4 py-12">
        <header className="text-center">
          <h1 className="font-display text-2xl font-bold uppercase tracking-[0.2em] text-eva-text">
            Arena rules
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-eva-text-dim">
            Quick orientation before you enter the arena. A video walkthrough
            will appear here soon.
          </p>
        </header>

        {/*
          VIDEO PLACEHOLDER — replace this block with a <video> or embedded
          player; keep max-width / aspect-ratio for layout stability.
        */}
        <div
          className="mx-auto w-full max-w-2xl overflow-hidden rounded-xl border border-dashed border-eva-border/60 bg-eva-darker/50 shadow-inner"
          style={{ aspectRatio: "16 / 9" }}
        >
          <div className="flex h-full min-h-[180px] flex-col items-center justify-center gap-2 px-6 text-center sm:min-h-0">
            <span className="text-xs font-mono uppercase tracking-widest text-eva-text-dim">
              Video placeholder
            </span>
            <p className="max-w-md text-sm text-eva-text-dim/90">
              Rules summary will be delivered as a short video. For now, you
              can continue to the arena — mechanics are also available from the
              in-app guide.
            </p>
          </div>
        </div>

        <div className="flex justify-center">
          <EvaButton
            className="min-w-[200px] uppercase tracking-wider"
            type="button"
            variant="primary"
            onClick={handleContinue}
          >
            Continue
          </EvaButton>
        </div>
      </div>
    </div>
  );
}
