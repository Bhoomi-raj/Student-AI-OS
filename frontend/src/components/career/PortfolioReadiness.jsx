
import {
  Award,
  CircleCheck,
  Circle,
} from "lucide-react";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";
import ProgressBar from "../ui/ProgressBar";
import EmptyState from "../ui/EmptyState";

import {
  getProjectReadiness,
  getPortfolioStatistics,
} from "../../utils/projectUtils";

function PortfolioReadiness({ projects = [] }) {
  const statistics = getPortfolioStatistics(projects);

  return (
    <Card>

      <SectionHeader
        title="Portfolio Readiness"
        subtitle="Identify missing portfolio information"
        icon={Award}
      />

      {!projects.length ? (
        <EmptyState
          icon={Award}
          title="No projects to analyze"
          description="Add projects to assess portfolio completeness."
        />
      ) : (
        <div className="space-y-5 mt-5">

          <div className="bg-primary-light rounded-xl p-4">
            <p className="text-sm text-primary">
              Overall Portfolio Score
            </p>

            <p className="text-3xl font-bold text-primary mt-2">
              {statistics.readiness}%
            </p>

            <div className="mt-3">
              <ProgressBar value={statistics.readiness} />
            </div>
          </div>

          {projects.map((project) => {
            const readiness = getProjectReadiness(project);

            return (
              <div
                key={project.id}
                className="border border-border rounded-xl p-4 space-y-3"
              >

                <div className="flex justify-between items-center gap-3">
                  <h4 className="font-semibold break-words">
                    {project.title}
                  </h4>

                  <span className="font-bold text-primary">
                    {readiness.score}%
                  </span>
                </div>

                <ProgressBar
                  value={readiness.score}
                  variant={
                    readiness.score >= 80
                      ? "success"
                      : "primary"
                  }
                />

                {readiness.checks.map((check) => (
                  <div
                    key={check.label}
                    className="flex items-center gap-2 text-sm"
                  >
                    {check.completed ? (
                      <CircleCheck
                        size={16}
                        className="text-success shrink-0"
                      />
                    ) : (
                      <Circle
                        size={16}
                        className="text-text-muted shrink-0"
                      />
                    )}

                    <span className={
                      check.completed
                        ? "text-text-primary"
                        : "text-text-secondary"
                    }>
                      {check.label}
                    </span>
                  </div>
                ))}

              </div>
            );
          })}

          <p className="text-xs text-text-muted">
            This score measures portfolio completeness,
            not technical quality or hiring probability.
          </p>

        </div>
      )}

    </Card>
  );
}

export default PortfolioReadiness;
