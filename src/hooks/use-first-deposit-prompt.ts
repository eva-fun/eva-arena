import { useState, useCallback, useEffect } from "react";

/** 与 Arena / My EVA 首次充值提示共用 */
export const EVA_FIRST_DEPOSIT_PROMPT_SEEN_KEY = "eva_first_deposit_prompt_seen";

/**
 * Hook to detect and manage first deposit prompt state using localStorage.
 * Returns whether user should see the first deposit prompt and a function to dismiss it.
 */
export function useFirstDepositPrompt() {
  const [shouldShowPrompt, setShouldShowPrompt] = useState<boolean>(() => {
    // Check localStorage on initial render
    if (typeof window === "undefined") return false;

    return localStorage.getItem(EVA_FIRST_DEPOSIT_PROMPT_SEEN_KEY) !== "true";
  });

  // Sync with localStorage on mount (for SSR compatibility)
  useEffect(() => {
    const seen = localStorage.getItem(EVA_FIRST_DEPOSIT_PROMPT_SEEN_KEY) === "true";

    setShouldShowPrompt(!seen);
  }, []);

  const dismissPrompt = useCallback(() => {
    localStorage.setItem(EVA_FIRST_DEPOSIT_PROMPT_SEEN_KEY, "true");
    setShouldShowPrompt(false);
  }, []);

  return { shouldShowPrompt, dismissPrompt };
}
