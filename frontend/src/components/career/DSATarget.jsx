
import { Target, Pencil } from "lucide-react";

function DSATarget({
  solved,
  target,
  onEdit,
  saving = false,
}) {
  const progress = target > 0
    ? Math.min(100, Math.round(solved / target * 100))
    : 0;

  return (
    <div className="rounded-xl bg-gradient-to-r from-sidebar via-blue-900 to-primary text-white p-6 sm:p-8">

      <div className="flex flex-wrap items-center justify-between gap-6">

        <div className="flex-1 min-w-[200px]">

          <div className="flex items-center gap-2 text-blue-200 text-xs font-semibold">
            <Target size={18} />
            YOUR DSA TARGET
          </div>

          <h2 className="text-3xl font-bold text-white mt-3">
            {solved} / {target}
          </h2>

          <p className="text-sm text-blue-100 mt-2">
            {solved >= target
              ? "Congratulations! Your target is achieved."
              : `${target - solved} more problems to reach your target.`}
          </p>

          <button
            type="button"
            onClick={onEdit}
            disabled={saving}
            className="flex items-center gap-2 mt-5 bg-white/15 hover:bg-white/25 rounded-lg px-4 py-2 text-sm disabled:opacity-50"
          >
            <Pencil size={15} />
            Edit Target
          </button>

        </div>

        <div className="relative w-32 h-32 shrink-0">

          <svg viewBox="0 0 120 120">

            <circle
              cx="60"
              cy="60"
              r="49"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="9"
              fill="none"
            />

            <circle
              cx="60"
              cy="60"
              r="49"
              stroke="#93C5FD"
              strokeWidth="9"
              fill="none"
              pathLength="100"
              strokeDasharray={`${progress} 100`}
              strokeLinecap="round"
              transform="rotate(-90 60 60)"
            />

          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold">
              {progress}%
            </span>
            <span className="text-xs text-blue-200">
              Completed
            </span>
          </div>

        </div>

      </div>

    </div>
  );
}

export default DSATarget;
