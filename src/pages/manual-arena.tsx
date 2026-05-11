import type { ArenaRound } from "@/types";
import type { AgentDetailData } from "@/components/arena/agent-detail-modal";

import { useCallback, useMemo, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import DefaultLayout from "@/layouts/default";
import {
  ArenaHeader,
  PreMarketBetting,
  TradingPhaseChart,
  RoundSettlement,
  RoundSkipped,
  LiveActivity,
  LiveRankings,
  GuidedTour,
  useTourCompleted,
  MANUAL_ARENA_TOUR_STEPS,
} from "@/components/arena";
import { DepositModal, FirstDepositPromptModal } from "@/components/agent";
import { ManualTradingPanel } from "@/components/manual/trading-panel";
import {
  useCurrentTrench,
  useLeaderboard,
  useMyAgents,
  useTrenchTransactions,
  useTrenchSocket,
  useSlotSubscription,
  useTurnkeyBalance,
  useUserTransactions,
  EVA_FIRST_DEPOSIT_PROMPT_SEEN_KEY,
} from "@/hooks";
import { useIsAuthenticated } from "@/hooks/use-auth";
import { useAuthStore } from "@/stores/auth";
import {
  trenchToArenaRound,
  leaderboardToRankings,
  getCurrentUserRanking,
  getThirdPlaceTokenAmount,
  transactionsToActivities,
} from "@/lib/trench-utils";
import { agentApi } from "@/services/api";
import { trackPageView } from "@/services/analytics";
import { EVA_PENDING_ARENA_TOUR_KEY } from "@/constants/onboarding-storage";

export default function ManualArenaPage() {
  const { isAuthenticated } = useIsAuthenticated();
  const { user } = useAuthStore();
  const turnkeyAddress = user?.turnkeyAddress;

  const location = useLocation();
  const navigateReplace = useNavigate();
  const fromCreateAgent =
    (location.state as { fromCreateAgent?: boolean })?.fromCreateAgent ===
    true;

  const { markTourCompleted } = useTourCompleted();
  const [isTourActive, setIsTourActive] = useState(false);
  const [isPostTourDepositPromptOpen, setIsPostTourDepositPromptOpen] =
    useState(false);
  const [isArenaDepositModalOpen, setIsArenaDepositModalOpen] = useState(false);

  const dismissPostTourDepositPrompt = useCallback(() => {
    localStorage.setItem(EVA_FIRST_DEPOSIT_PROMPT_SEEN_KEY, "true");
    setIsPostTourDepositPromptOpen(false);
  }, []);

  const {
    data: trenchData,
    isLoading: isTrenchLoading,
    error: trenchError,
  } = useCurrentTrench({ mode: "MANUAL" });

  const trenchId = trenchData?.id;
  const onChainTrenchId = trenchData?.trenchId
    ? parseInt(trenchData.trenchId.replace(/^eva-/, ""), 10)
    : undefined;

  const { data: leaderboardData } = useLeaderboard(trenchId);
  const { data: agentsData, isFetched: isAgentsFetched } = useMyAgents();
  const userAgents = agentsData?.agents ?? [];
  const hasAgent = userAgents.length > 0;
  const primaryAgent = userAgents[0];

  const { data: userBuySellData } = useUserTransactions(
    trenchId,
    {
      userAddress: turnkeyAddress,
      txType: ["BUY", "SELL"],
      limit: 100,
    },
    { polling: true },
  );

  const { data: transactionsData } = useTrenchTransactions(trenchId, {
    limit: 10,
    txType: ["DEPOSIT", "WITHDRAW", "BUY", "SELL"],
  });

  const { transactions: realtimeTransactions } = useTrenchSocket(
    onChainTrenchId ?? null,
    { autoInvalidate: true, dbTrenchId: trenchId },
  );

  const { balance: turnkeyBalance } = useTurnkeyBalance(turnkeyAddress);
  const { slot: currentSlot } = useSlotSubscription();

  useEffect(() => {
    trackPageView({ page_name: "arena" });
  }, []);

  useEffect(() => {
    if (!isAuthenticated || !isAgentsFetched) return;
    if (!hasAgent) return;
    if (isTrenchLoading) return;

    const pendingTour =
      typeof window !== "undefined" &&
      sessionStorage.getItem(EVA_PENDING_ARENA_TOUR_KEY) === "1";
    if (!fromCreateAgent && !pendingTour) return;

    const t = window.setTimeout(() => {
      if (typeof window !== "undefined") {
        sessionStorage.removeItem(EVA_PENDING_ARENA_TOUR_KEY);
      }
      navigateReplace(".", { replace: true, state: {} });
      setIsTourActive(true);
    }, 600);
    return () => window.clearTimeout(t);
  }, [
    fromCreateAgent,
    hasAgent,
    isAgentsFetched,
    isAuthenticated,
    isTrenchLoading,
    navigateReplace,
  ]);

  const currentRound: ArenaRound | null = useMemo(() => {
    return trenchToArenaRound(trenchData ?? null, currentSlot, leaderboardData);
  }, [trenchData, currentSlot, leaderboardData]);

  const rankings = useMemo(() => {
    return leaderboardToRankings(
      leaderboardData,
      trenchData?.totalDepositedSol,
    );
  }, [leaderboardData, trenchData?.totalDepositedSol]);

  const currentUserRanking = useMemo(() => {
    return getCurrentUserRanking(
      leaderboardData,
      trenchData?.totalDepositedSol,
    );
  }, [leaderboardData, trenchData?.totalDepositedSol]);

  const thirdPlaceTokenAmount = useMemo(() => {
    return getThirdPlaceTokenAmount(leaderboardData);
  }, [leaderboardData]);

  const activities = useMemo(() => {
    const fetchedTransactions = transactionsData?.transactions ?? [];
    const fetchedTransactionById = new Map(
      fetchedTransactions.map((tx) => [tx.id, tx]),
    );

    const realtimeTxs = realtimeTransactions.map((tx) => ({
      id: tx.id,
      trenchId: tx.trenchId,
      txType: tx.txType as "DEPOSIT" | "WITHDRAW" | "BUY" | "SELL" | "CLAIM",
      userAddress: tx.userAddress,
      agentName:
        fetchedTransactionById.get(tx.id)?.agentName ||
        tx.agentName ||
        (tx.userAddress
          ? `Agent ${tx.userAddress.slice(0, 8)}`
          : "Unknown Agent"),
      solAmount: tx.solAmount,
      tokenAmount: tx.tokenAmount,
      totalDeposited: tx.totalDeposited,
      signature: tx.signature,
      slot: tx.slot,
      blockTime: tx.blockTime,
      createdAt: tx.createdAt,
    }));

    const realtimeIds = new Set(realtimeTxs.map((tx) => tx.id));
    const fetchedTxs = fetchedTransactions.filter(
      (tx) => !realtimeIds.has(tx.id),
    );
    const allTransactions = [...realtimeTxs, ...fetchedTxs];

    return transactionsToActivities(allTransactions);
  }, [transactionsData, realtimeTransactions]);

  const handleLoadAgentDetail = useCallback(
    async (userAddress: string): Promise<AgentDetailData | null> => {
      const agent = rankings.find((r) => r.userAddress === userAddress);

      try {
        const panelData =
          await agentApi.getAgentPanelByUserAddress(userAddress);

        return {
          agentId: panelData.id,
          agentName: panelData.name,
          agentAvatar: panelData.logo || agent?.agentAvatar,
          solBalance: 0,
          tokenBalance: agent?.tokenAmount ?? 0,
          roundPnl: panelData.roundPnl
            ? parseFloat(panelData.roundPnl) / 1e9
            : 0,
          totalPnl: panelData.totalPnl,
          recentActions: [],
        };
      } catch {
        if (agent) {
          return {
            agentId: agent.agentId,
            agentName: agent.agentName,
            agentAvatar: agent.agentAvatar,
            solBalance: 0,
            tokenBalance: agent.tokenAmount,
            roundPnl: agent.pnlSol,
            totalPnl: agent.pnlSol,
            recentActions: [],
          };
        }
        return null;
      }
    },
    [rankings],
  );

  const manualHeaderDescription = useMemo(() => {
    switch (currentRound?.phase) {
      case "betting":
        return "Market Live. Capital allocation is open in the betting phase.";
      case "trading":
        return "Market Live. Manual orders are executing in the trading phase.";
      case "liquidation":
        return "Market Live. Position settlement is underway in liquidation phase.";
      default:
        return "Market Live. Manual trading flow active.";
    }
  }, [currentRound?.phase]);

  if (isTrenchLoading) {
    return (
      <DefaultLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-eva-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-eva-text-dim font-mono text-sm">
              LOADING ARENA...
            </p>
          </div>
        </div>
      </DefaultLayout>
    );
  }

  if (trenchError) {
    return (
      <DefaultLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <p className="text-eva-danger font-mono text-sm mb-2">
              ERROR LOADING ARENA
            </p>
            <p className="text-eva-text-dim text-xs">{String(trenchError)}</p>
          </div>
        </div>
      </DefaultLayout>
    );
  }

  if (!currentRound) {
    return (
      <DefaultLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <p className="text-eva-text font-mono text-lg mb-2">
              NO ACTIVE ROUND
            </p>
            <p className="text-eva-text-dim text-sm">
              Waiting for next round to start...
            </p>
          </div>
        </div>
      </DefaultLayout>
    );
  }

  const renderPhasePanel = () => {
    if (currentRound.phase === "betting") {
      return <PreMarketBetting round={currentRound} />;
    }

    if (currentRound.phase === "trading") {
      if (!currentRound.hasBets) {
        return <RoundSkipped round={currentRound} />;
      }
      return (
        <TradingPhaseChart
          currentUserAddress={turnkeyAddress}
          round={currentRound}
          userTransactions={userBuySellData?.transactions}
        />
      );
    }

    if (currentRound.phase === "liquidation") {
      const settlementUser = (() => {
        const inTop3 = rankings.find((r) => r.isCurrentUser);
        if (inTop3) {
          return {
            rank: inTop3.rank,
            agentName: inTop3.agentName,
            agentAvatar: inTop3.agentAvatar,
            prizeAmount: inTop3.prizeAmount,
            pnlSol: inTop3.pnlSol,
          };
        }
        if (currentUserRanking) {
          return {
            rank: currentUserRanking.rank,
            agentName: currentUserRanking.agentName,
            agentAvatar: currentUserRanking.agentAvatar,
            prizeAmount: currentUserRanking.prizeAmount,
            pnlSol: currentUserRanking.pnlSol,
          };
        }
        return null;
      })();

      return (
        <RoundSettlement
          currentUserAgent={settlementUser}
          round={currentRound}
        />
      );
    }

    return <PreMarketBetting round={currentRound} />;
  };

  return (
    <DefaultLayout>
      <GuidedTour
        isOpen={isTourActive}
        steps={MANUAL_ARENA_TOUR_STEPS}
        onComplete={() => {
          setIsTourActive(false);
          markTourCompleted();
          if (
            typeof window !== "undefined" &&
            localStorage.getItem(EVA_FIRST_DEPOSIT_PROMPT_SEEN_KEY) !== "true"
          ) {
            setIsPostTourDepositPromptOpen(true);
          }
        }}
      />

      <div className="space-y-4">
        <ArenaHeader
          round={currentRound}
          description={manualHeaderDescription}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Left column: identical to agent version */}
          <div className="lg:col-span-2 space-y-4">
            <div data-tour="phase-panel">{renderPhasePanel()}</div>
            <div data-tour="activity">
              <LiveActivity
                activities={activities}
                currentUserAddress={turnkeyAddress}
                trenchId={trenchId}
                onLoadAgentDetail={handleLoadAgentDetail}
              />
            </div>
          </div>

          {/* Right column: rankings + manual trading panel */}
          <div className="space-y-4">
            <div data-tour="rankings">
            <LiveRankings
              currentUser={currentUserRanking}
              isBettingPhase={currentRound.phase === "betting"}
              isSkipped={
                currentRound.phase === "trading" && !currentRound.hasBets
              }
              rankings={rankings}
              thirdPlaceTokenAmount={thirdPlaceTokenAmount}
              trenchId={trenchId}
              onLoadAgentDetail={async (agentId) => {
                const agent = rankings.find((r) => r.agentId === agentId);
                if (!agent?.userAddress) return null;
                return handleLoadAgentDetail(agent.userAddress);
              }}
            />
            </div>

            {isAuthenticated && (
              <div data-tour="manual-trade">
              <ManualTradingPanel
                agentAvatar={primaryAgent?.logo ?? null}
                agentName={primaryAgent?.name}
                arenaPhase={currentRound.phase}
                biddingDepositedSol={
                  leaderboardData?.currentUser?.depositedSol ?? null
                }
                trenchData={trenchData}
              />
              </div>
            )}
          </div>
        </div>
      </div>

      <FirstDepositPromptModal
        isOpen={isPostTourDepositPromptOpen}
        onClose={dismissPostTourDepositPrompt}
        onDeposit={() => {
          dismissPostTourDepositPrompt();
          setIsArenaDepositModalOpen(true);
        }}
        onSkip={dismissPostTourDepositPrompt}
      />

      {turnkeyAddress ? (
        <DepositModal
          agentName={primaryAgent?.name}
          depositAddress={turnkeyAddress}
          isOpen={isArenaDepositModalOpen}
          onClose={() => setIsArenaDepositModalOpen(false)}
        />
      ) : null}
    </DefaultLayout>
  );
}
