import { Outlet } from "react-router-dom";

import { useAgentCheck } from "@/hooks/use-agent-check";

/**
 * Wraps routes that require a user avatar (backend Agent) before access.
 * Redirects to /create-agent when authenticated and the user has no agents.
 * /create-agent and /join must be sibling routes, not children of this layout.
 */
export function RequireAvatarLayout() {
  const { hasAgent, isLoading, isFetched } = useAgentCheck({
    skipPaths: ["/create-agent"],
    noAgentRedirect: "/create-agent",
  });

  const waitingRedirect = isFetched && !hasAgent;

  if (isLoading || waitingRedirect) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-eva-dark">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-eva-primary border-t-transparent rounded-full animate-spin" />
          <span className="text-eva-text-dim text-sm font-mono uppercase tracking-wider">
            {isLoading ? "Loading…" : "Setting up your avatar…"}
          </span>
        </div>
      </div>
    );
  }

  return <Outlet />;
}
