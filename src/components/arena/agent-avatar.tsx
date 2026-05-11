import clsx from "clsx";

export interface AgentAvatarProps {
  avatar?: string | null;
  name: string;
  /** Frame size; default matches `AgentDashboardCard` (w-14 h-14). */
  className?: string;
}

/** Default agent avatar with EVA-style geometric design — same as Agent dashboard card. */
export function AgentAvatar({ avatar, name, className }: AgentAvatarProps) {
  const frame = clsx(
    "rounded-lg border border-eva-border shrink-0 overflow-hidden",
    className ?? "h-14 w-14",
  );

  if (avatar) {
    return (
      <img
        alt={name}
        className={clsx(frame, "object-cover bg-eva-dark")}
        src={avatar}
      />
    );
  }

  return (
    <div
      className={clsx(
        frame,
        "flex items-center justify-center bg-eva-dark",
      )}
    >
      <svg className="h-full w-full" viewBox="0 0 56 56">
        <defs>
          <linearGradient
            id="eva-avatar-bg-shared"
            x1="0%"
            x2="100%"
            y1="0%"
            y2="100%"
          >
            <stop offset="0%" stopColor="#1a1a25" />
            <stop offset="100%" stopColor="#0a0a0f" />
          </linearGradient>
          <linearGradient
            id="eva-avatar-accent-shared"
            x1="0%"
            x2="100%"
            y1="0%"
            y2="100%"
          >
            <stop offset="0%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#6d28d9" />
          </linearGradient>
        </defs>
        <rect fill="url(#eva-avatar-bg-shared)" height="56" width="56" />
        <polygon
          fill="none"
          opacity="0.6"
          points="28,8 44,28 28,48 12,28"
          stroke="#a855f7"
          strokeWidth="1.5"
        />
        <polygon
          fill="url(#eva-avatar-accent-shared)"
          opacity="0.4"
          points="28,14 38,28 28,42 18,28"
        />
        <circle cx="28" cy="28" fill="#a855f7" opacity="0.8" r="6" />
        <circle cx="28" cy="28" fill="#e879f9" r="3" />
        <line
          opacity="0.4"
          stroke="#c084fc"
          strokeWidth="1"
          x1="12"
          x2="20"
          y1="12"
          y2="20"
        />
        <line
          opacity="0.4"
          stroke="#c084fc"
          strokeWidth="1"
          x1="44"
          x2="36"
          y1="12"
          y2="20"
        />
        <line
          opacity="0.4"
          stroke="#c084fc"
          strokeWidth="1"
          x1="12"
          x2="20"
          y1="44"
          y2="36"
        />
        <line
          opacity="0.4"
          stroke="#c084fc"
          strokeWidth="1"
          x1="44"
          x2="36"
          y1="44"
          y2="36"
        />
      </svg>
    </div>
  );
}
