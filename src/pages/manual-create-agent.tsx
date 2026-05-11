import { useCallback, useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import clsx from "clsx";
import { LayoutGroup, motion } from "framer-motion";

import { StepNameAvatar } from "@/components/agent/steps/step-name-avatar";
import { EVA_AVATAR_CREATE_FLOW_KEY } from "@/constants/onboarding-storage";
import {
  useAgentLogos,
  useCreateAgent,
  useMyAgents,
  usePromptTemplate,
  useUploadAvatar,
} from "@/hooks/use-agents";
import { useAuthStore } from "@/stores/auth";
import { trackPageView } from "@/services/analytics";

const DEFAULT_FILTER_CONFIG = {
  progress: { min: 0, max: 100 },
};

const GUIDE_LINES = [
  "Hey, pilot, welcome to EVA.",
  "Before entering EVA, please create your avatar.",
] as const;

/** 略软、少回弹，让整段上移更像「缓到位」而不是弹一下 */
const LAYOUT_SPRING = {
  type: "spring" as const,
  stiffness: 88,
  damping: 26,
  mass: 1,
};

const FORM_EASE = [0.2, 1, 0.34, 1] as const;

export default function ManualCreateAgentPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const {
    data: agentsData,
    isSuccess: agentsLoaded,
    isLoading: agentsLoading,
  } = useMyAgents();
  const hasAgent = (agentsData?.agents?.length ?? 0) > 0;

  const { data: logosData, isLoading: isLoadingLogos } = useAgentLogos();
  const {
    data: promptTemplateData,
    isLoading: isLoadingTemplate,
    isError: isTemplateError,
    refetch: refetchTemplate,
  } = usePromptTemplate();
  const createAgentMutation = useCreateAgent();
  const uploadAvatarMutation = useUploadAvatar();

  const [selectedLogoUrl, setSelectedLogoUrl] = useState<string | null>(null);
  const [customAvatars, setCustomAvatars] = useState<string[]>([]);
  const [agentName, setAgentName] = useState("");
  const [typedGuideText, setTypedGuideText] = useState("");
  const [isGuideComplete, setIsGuideComplete] = useState(false);
  /** 文案先平滑上移，再渐入表单，避免与 flex 重排叠在一起像“瞬移” */
  const [guideLifted, setGuideLifted] = useState(false);
  const [formRevealed, setFormRevealed] = useState(false);

  useEffect(() => {
    trackPageView({ page_name: "create_agent" });
  }, []);

  useEffect(() => {
    if (logosData?.small && logosData.small.length > 0 && !selectedLogoUrl) {
      setSelectedLogoUrl(logosData.small[0]);
    }
  }, [logosData, selectedLogoUrl]);

  useEffect(() => {
    const timeoutIds: number[] = [];
    let cancelled = false;

    const schedule = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        if (!cancelled) fn();
      }, ms);
      timeoutIds.push(id);
    };

    setTypedGuideText("");
    setIsGuideComplete(false);

    let lineIndex = 0;
    let charIndex = 0;

    const typeNext = () => {
      if (cancelled || lineIndex >= GUIDE_LINES.length) return;

      const currentLine = GUIDE_LINES[lineIndex];
      if (charIndex < currentLine.length) {
        charIndex += 1;
        const typed = currentLine.slice(0, charIndex);
        const previousLines = GUIDE_LINES.slice(0, lineIndex).join("\n");
        setTypedGuideText(previousLines ? `${previousLines}\n${typed}` : typed);
        schedule(typeNext, 55);
        return;
      }

      lineIndex += 1;
      charIndex = 0;
      if (lineIndex >= GUIDE_LINES.length) {
        setIsGuideComplete(true);
        return;
      }
      schedule(typeNext, 2000);
    };

    typeNext();

    return () => {
      cancelled = true;
      timeoutIds.forEach((tid) => window.clearTimeout(tid));
    };
  }, []);

  const handleAvatarUpload = useCallback(
    async (file: File) => {
      try {
        const result = await uploadAvatarMutation.mutateAsync(file);
        setCustomAvatars((prev) => [...prev, result.url]);
        setSelectedLogoUrl(result.url);
      } catch (error) {
        console.error("Failed to upload avatar:", error);
      }
    },
    [uploadAvatarMutation],
  );

  const handleCreateAgent = useCallback(async () => {
    if (
      !agentName.trim() ||
      !selectedLogoUrl ||
      !promptTemplateData?.bettingStrategyTemplate
    ) {
      return;
    }

    const pdaAddress = `pda_${Date.now()}_${Math.random().toString(36).substring(7)}`;

    try {
      sessionStorage.setItem(EVA_AVATAR_CREATE_FLOW_KEY, "1");
      await createAgentMutation.mutateAsync({
        name: agentName.trim(),
        logo: selectedLogoUrl,
        pdaAddress,
        bettingStrategyPrompt: promptTemplateData.bettingStrategyTemplate,
        tradingStrategyPrompt: promptTemplateData.tradingStrategyTemplate,
        filterConfig: DEFAULT_FILTER_CONFIG,
      });
      navigate("/rules-intro", {
        replace: true,
        state: { fromCreateAgent: true },
      });
    } catch (error) {
      sessionStorage.removeItem(EVA_AVATAR_CREATE_FLOW_KEY);
      console.error("Failed to create agent:", error);
    }
  }, [
    agentName,
    selectedLogoUrl,
    promptTemplateData,
    createAgentMutation,
    navigate,
  ]);

  if (
    isAuthenticated &&
    agentsLoaded &&
    hasAgent &&
    sessionStorage.getItem(EVA_AVATAR_CREATE_FLOW_KEY) !== "1"
  ) {
    return <Navigate replace to="/" />;
  }

  if (isAuthenticated && agentsLoading) {
    return (
      <div className="relative min-h-screen bg-eva-dark">
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
          <div className="absolute inset-0 cyber-grid-bg cyber-grid-anim" />
          <div className="cyber-grid-fade-mask" />
          <div className="cyber-scan-line-global" />
        </div>
        <div className="relative z-10 flex min-h-screen items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-eva-primary border-t-transparent" />
        </div>
      </div>
    );
  }

  const isBootLoading =
    isLoadingLogos || isLoadingTemplate || !promptTemplateData;

  const formReady =
    isGuideComplete && !isBootLoading && !isTemplateError;

  useEffect(() => {
    if (!formReady) {
      setGuideLifted(false);
      setFormRevealed(false);
      return;
    }

    setGuideLifted(false);
    setFormRevealed(false);

    const liftId = window.setTimeout(() => setGuideLifted(true), 60);
    /** 与上移弹簧后半段重叠，衔接更顺，避免「停一下再出表单」 */
    const formId = window.setTimeout(() => setFormRevealed(true), 680);

    return () => {
      window.clearTimeout(liftId);
      window.clearTimeout(formId);
    };
  }, [formReady]);

  return (
    <div className="relative min-h-screen bg-eva-dark">
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute inset-0 cyber-grid-bg cyber-grid-anim" />
        <div className="cyber-grid-fade-mask" />
        <div className="cyber-scan-line-global" />
      </div>
      <div
        className={clsx(
          "relative z-10 min-h-screen flex justify-center px-3 py-8",
          guideLifted
            ? "items-center"
            : "items-start pt-[calc(50vh-44px)]",
        )}
      >
        <LayoutGroup>
          <motion.div
            layout
            className="w-full max-w-5xl flex flex-col items-stretch gap-8"
            transition={LAYOUT_SPRING}
          >
          <motion.div layout="position" transition={LAYOUT_SPRING}>
            <p className="text-2xl font-display font-bold tracking-wider text-eva-text whitespace-pre-line text-center min-h-[88px] leading-relaxed">
              {typedGuideText}
              {!isGuideComplete && (
                <span className="inline-block ml-0.5 w-[8px] animate-pulse">|</span>
              )}
            </p>
          </motion.div>

          {isGuideComplete && isTemplateError && (
            <div className="flex flex-wrap items-center gap-3 rounded border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              <span>Failed to load default strategy templates.</span>
              <button
                className="rounded border border-red-400/60 px-3 py-1 text-xs uppercase tracking-wider text-red-200 hover:bg-red-500/20"
                type="button"
                onClick={() => void refetchTemplate()}
              >
                Retry
              </button>
            </div>
          )}

          {isGuideComplete &&
            (isBootLoading && !isTemplateError ? (
              <div className="flex min-h-[280px] items-center justify-center rounded border border-eva-border/40 bg-eva-darker/40 transition-opacity duration-700 ease-[cubic-bezier(0.33,0.85,0.25,1)] opacity-100">
                <div className="flex flex-col items-center gap-3">
                  <div className="h-10 w-10 animate-spin rounded-full border-2 border-eva-primary border-t-transparent" />
                  <span className="text-xs font-mono uppercase tracking-wider text-eva-text-dim">
                    Loading…
                  </span>
                </div>
              </div>
            ) : null)}

          {formReady && (
            <motion.div
              className="flex flex-col gap-4"
              initial={false}
              animate={{
                opacity: formRevealed ? 1 : 0,
                y: formRevealed ? 0 : 16,
                filter: formRevealed ? "blur(0px)" : "blur(4px)",
              }}
              transition={{
                opacity: { duration: 1.12, ease: FORM_EASE },
                y: { duration: 1.12, ease: FORM_EASE },
                filter: { duration: 0.85, ease: FORM_EASE },
              }}
              style={{ pointerEvents: formRevealed ? "auto" : "none" }}
            >
              <StepNameAvatar
                agentName={agentName}
                customAvatars={customAvatars}
                hideBackButton
                isLoadingLogos={isLoadingLogos}
                isUploading={uploadAvatarMutation.isPending}
                logosData={logosData}
                selectedLogoUrl={selectedLogoUrl}
                submitAction={{
                  onSubmit: () => void handleCreateAgent(),
                  isSubmitting: createAgentMutation.isPending,
                  label: "CREATE AVATAR",
                }}
                uploadError={uploadAvatarMutation.isError}
                onAgentNameChange={setAgentName}
                onAvatarSelect={setSelectedLogoUrl}
                onAvatarUpload={handleAvatarUpload}
                onBack={() => {}}
              />

              {createAgentMutation.isError && (
                <div className="rounded border border-red-500/50 bg-red-500/10 px-4 py-3">
                  <span className="text-sm font-mono text-red-400">
                    {(createAgentMutation.error as { message?: string })
                      ?.message ||
                      "Failed to create avatar. Please try again."}
                  </span>
                </div>
              )}
            </motion.div>
          )}
          </motion.div>
        </LayoutGroup>
      </div>
    </div>
  );
}
