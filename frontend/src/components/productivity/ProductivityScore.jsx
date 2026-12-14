
import { Zap } from "lucide-react";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";
import ProgressBar from "../ui/ProgressBar";

import {
  productivityWeights,
} from "../../constants/productivityAnalyticsOptions";

function ProductivityScore({ analytics }) {
  const score = analytics.score ?? 0;

  const labels = {
    study: "Study Target",
    tasks: "Task Completion",
    consistency: "Study Consistency",
    goals: "Goal Progress",
    planner: "Study Planner",
  };

  return (
    <Card>
      <SectionHeader
        title="Productivity Score"
        subtitle="Your overall productivity performance"
        icon={Zap}
      />

      <div className="flex flex-col items-center py-6">
        <div className="relative w-44 h-44">

          <svg viewBox="0 0 120 120" className="w-full">

            <circle
              cx="60"
              cy="60"
              r="49"
              fill="none"
              stroke="#E2E8F0"
              strokeWidth="9"
            />

            <circle
              cx="60"
              cy="60"
              r="49"
              fill="none"
              stroke="#2563EB"
              strokeWidth="9"
              strokeLinecap="round"
              pathLength="100"
              strokeDasharray={`${score} 100`}
              transform="rotate(-90 60 60)"
            />

          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">

            <span className="text-4xl font-bold text-primary">
              {analytics.score ?? "N/A"}
            </span>

            <span className="text-sm text-text-secondary">
              out of 100
            </span>

          </div>
        </div>

        <h3 className="font-semibold text-lg mt-3">
          {analytics.rating}
        </h3>
      </div>

      <div className="space-y-4">
        {Object.entries(labels).map(([key, label]) => {
          const value = analytics.metrics[key];

          return (
            <div key={key}>

              <div className="flex justify-between text-sm mb-2">

                <span>
                  {label}

                  <span className="text-text-muted text-xs ml-2">
                    ({productivityWeights[key]}%)
                  </span>
                </span>

                <span className="font-medium">
                  {value == null ? "N/A" : `${value}%`}
                </span>

              </div>

              <ProgressBar value={value ?? 0} />

            </div>
          );
        })}
      </div>

      <p className="text-xs text-text-muted mt-4">
        Factors without applicable data are excluded
        from the weighted score.
      </p>
    </Card>
  );
}

export default ProductivityScore;
