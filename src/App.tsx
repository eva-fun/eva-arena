import { useEffect } from "react";
import {
  Navigate,
  Route,
  Routes,
  useSearchParams,
} from "react-router-dom";

import ArenaPage from "@/pages/arena";
import MyAgentPage from "@/pages/my-agent";
import LeaderboardPage from "@/pages/leaderboard";
import ManualArenaPage from "@/pages/manual-arena";
import ManualCreateAgentPage from "@/pages/manual-create-agent";
import PostCreateRulesIntroPage from "@/pages/post-create-rules-intro";
import { AlphaGuard, RequireAvatarLayout } from "@/components/auth";
import { useAppMode } from "@/contexts/app-mode";
import { setReferralCode } from "@/lib/referral-code";

function ReferralRedirect() {
  const [searchParams] = useSearchParams();
  const ref = searchParams.get("ref");
  if (ref) {
    setReferralCode(ref);
  }
  return <Navigate replace to="/" />;
}

function AgentRoutes() {
  return (
    <Routes>
      <Route path="/join" element={<ReferralRedirect />} />
      <Route
        element={
          <AlphaGuard>
            <ManualCreateAgentPage />
          </AlphaGuard>
        }
        path="/create-agent"
      />
      <Route
        element={
          <AlphaGuard>
            <RequireAvatarLayout />
          </AlphaGuard>
        }
      >
        <Route element={<ArenaPage />} index />
        <Route element={<MyAgentPage />} path="my-agent" />
        <Route element={<LeaderboardPage />} path="leaderboard" />
        <Route element={<PostCreateRulesIntroPage />} path="rules-intro" />
      </Route>
    </Routes>
  );
}

function ManualRoutes() {
  return (
    <Routes>
      <Route path="/join" element={<ReferralRedirect />} />
      <Route
        element={
          <AlphaGuard>
            <ManualCreateAgentPage />
          </AlphaGuard>
        }
        path="/create-agent"
      />
      <Route
        element={
          <AlphaGuard>
            <RequireAvatarLayout />
          </AlphaGuard>
        }
      >
        <Route element={<ManualArenaPage />} index />
        <Route element={<MyAgentPage />} path="my-agent" />
        <Route element={<LeaderboardPage />} path="leaderboard" />
        <Route element={<PostCreateRulesIntroPage />} path="rules-intro" />
      </Route>
    </Routes>
  );
}

function App() {
  const [searchParams] = useSearchParams();
  const { isManual } = useAppMode();

  useEffect(() => {
    const ref = searchParams.get("ref");
    if (ref) {
      setReferralCode(ref);
    }
  }, [searchParams]);

  return isManual ? <ManualRoutes /> : <AgentRoutes />;
}

export default App;
