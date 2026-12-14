
import {
  formatTimer,
  getTimerProgress,
} from "../../utils/focusUtils";

import {
  modeLabels,
} from "../../constants/focusOptions";

function TimerCircle({
  remaining,
  totalSeconds,
  mode,
  status,
}) {
  const radius = 112;

  const circumference =
    2 * Math.PI * radius;

  const progress = getTimerProgress(
    remaining,
    totalSeconds
  );

  const offset =
    circumference * progress / 100;

  const color =
    mode === "focus"
      ? "#2563EB"
      : "#059669";

  const statusLabels = {
    idle: "Ready to begin",
    running: modeLabels[mode],
    paused: "Paused",
    completed: "Session completed",
  };

  return (
    <div className="relative w-full max-w-[300px] aspect-square mx-auto">

      <svg
        viewBox="0 0 260 260"
        className="w-full h-full -rotate-90"
        aria-hidden="true"
      >

        <circle
          cx="130"
          cy="130"
          r={radius}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth="10"
        />

        <circle
          cx="130"
          cy="130"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-500"
        />

      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">

        <p className="text-xs uppercase tracking-widest text-text-secondary">

          {modeLabels[mode]}

        </p>

        <p
          role="timer"
          aria-label="Remaining time"
          className="text-5xl sm:text-6xl font-bold tabular-nums mt-3"
        >
          {formatTimer(remaining)}
        </p>

        <p className="text-sm text-text-secondary mt-3">

          {statusLabels[status]}

        </p>

      </div>

    </div>
  );
}

export default TimerCircle;
    