
import { Rocket, Target } from "lucide-react";

function CareerBanner({ settings, readiness }) {
  const score = readiness ?? 0;

  return (
    <div className="rounded-xl bg-gradient-to-r from-sidebar via-blue-900 to-primary p-6 sm:p-8 text-white">

      <div className="flex flex-wrap items-center justify-between gap-6">

        <div className="flex-1 min-w-[220px]">

          <div className="flex items-center gap-2 text-blue-200 text-xs font-semibold tracking-wider">
            <Rocket size={16} />

            YOUR CAREER JOURNEY
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold text-white mt-3">
            Your future starts today.
          </h2>

          <p className="text-sm text-blue-100 mt-3 max-w-lg">
            Develop your technical skills, build meaningful
            projects and prepare for your next opportunity.
          </p>

          <div className="flex items-center gap-2 mt-5 text-sm">
            <Target size={18} />

            Target: {settings.targetRole}
          </div>

        </div>

        <div className="relative w-32 h-32 shrink-0">

          <svg viewBox="0 0 120 120" className="w-full">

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
              strokeDasharray={`${score} 100`}
              strokeLinecap="round"
              transform="rotate(-90 60 60)"
            />

          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">

            <span className="text-3xl font-bold">
              {readiness == null ? "N/A" : `${score}%`}
            </span>

            <span className="text-xs text-blue-200">
              Readiness
            </span>

          </div>

        </div>

      </div>

    </div>
  );
}

export default CareerBanner;
