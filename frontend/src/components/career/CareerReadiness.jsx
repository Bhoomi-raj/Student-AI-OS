
import { Link } from "react-router-dom";

import {
  Target,
  ChevronRight,
} from "lucide-react";

import Card from "../ui/Card";
import ProgressBar from "../ui/ProgressBar";
import SectionHeader from "../ui/SectionHeader";

function CareerReadiness({
  readiness,
  targetRole,
}) {
  const score = readiness.score ?? 0;

  return (
    <div className="space-y-5">

      <div className="bg-gradient-to-r from-sidebar via-sidebar-active to-primary rounded-2xl p-6 sm:p-8 text-white">

        <div className="flex flex-wrap items-center justify-between gap-6">

          <div className="space-y-3">

            <p className="text-xs uppercase tracking-widest text-blue-200">
              Career Readiness Score
            </p>

            <h2 className="text-4xl font-bold text-white">
              {readiness.score ?? "—"}
              <span className="text-lg text-blue-200">
                {" "}/ 100
              </span>
            </h2>

            <p className="font-medium">
              {readiness.rating.label}
            </p>

            <p className="text-sm text-blue-100">
              Target: {targetRole || "Not selected"}
            </p>

            <p className="text-xs text-blue-200">
              Assessment coverage: {readiness.coverage}%
            </p>

          </div>

          <svg
            viewBox="0 0 120 120"
            className="w-32 h-32 sm:w-40 sm:h-40"
            role="img"
            aria-label={`Readiness score ${readiness.score ?? "not assessed"}`}
          >

            <circle
              cx="60"
              cy="60"
              r="49"
              fill="none"
              stroke="rgba(255,255,255,0.15)"
              strokeWidth="9"
            />

            <circle
              cx="60"
              cy="60"
              r="49"
              fill="none"
              stroke="#93C5FD"
              strokeWidth="9"
              pathLength="100"
              strokeDasharray={`${score} 100`}
              strokeLinecap="round"
              transform="rotate(-90 60 60)"
            />

            <text
              x="60"
              y="67"
              textAnchor="middle"
              fill="white"
              fontSize="24"
              fontWeight="bold"
            >
              {readiness.score === null
                ? "—"
                : `${score}%`}
            </text>

          </svg>

        </div>

      </div>

      <Card>

        <SectionHeader
          title="Readiness Breakdown"
          subtitle="Performance across career preparation areas"
          icon={Target}
        />

        <div className="space-y-5 mt-6">

          {readiness.factors.map((factor) => (
            <div
              key={factor.key}
              className="space-y-2"
            >

              <div className="flex justify-between items-center gap-3">

                <Link
                  to={factor.path}
                  className="text-sm font-medium hover:text-primary flex items-center gap-1"
                >
                  {factor.label}
                  <ChevronRight size={14} />
                </Link>

                <span className="text-sm font-semibold">
                  {factor.score === null
                    ? "Not assessed"
                    : `${factor.score}%`}
                </span>

              </div>

              <ProgressBar
                value={factor.score ?? 0}
                variant={
                  factor.score >= 80
                    ? "success"
                    : "primary"
                }
              />

              <p className="text-xs text-text-muted">
                Weight: {factor.weight}%
              </p>

            </div>
          ))}

        </div>

        <p className="mt-5 text-xs text-text-secondary">
          Based on {readiness.assessedFactors} of{" "}
          {readiness.totalFactors} preparation areas.
          Unassessed areas are excluded from the score.
        </p>

      </Card>

    </div>
  );
}

export default CareerReadiness;
