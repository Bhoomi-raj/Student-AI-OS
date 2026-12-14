import {
  Zap,
  Clock,
  ListChecks,
  Flame,
} from "lucide-react";

import StatsCard from "../dashboard/StatsCard";

import {
  formatStudyDuration,
} from "../../utils/productivityUtils";

function AnalyticsStats({ analytics }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

      <StatsCard
        title="Productivity Score"
        value={analytics.score ?? "N/A"}
        suffix={analytics.score == null ? "" : "/100"}
        description={analytics.rating}
        icon={Zap}
        variant="primary"
      />

      <StatsCard
        title="Total Study Time"
        value={formatStudyDuration(
          analytics.totalMinutes
        )}
        description={`${analytics.totalSessions} sessions`}
        icon={Clock}
        variant="success"
      />

      <StatsCard
        title="Task Completion"
        value={analytics.metrics.tasks ?? "N/A"}
        suffix={
          analytics.metrics.tasks == null ? "" : "%"
        }
        description={`${analytics.completedTasks}/${analytics.totalTasks} tasks`}
        icon={ListChecks}
        variant="primary"
      />

      <StatsCard
        title="Study Streak"
        value={analytics.streak}
        suffix=" days"
        description="Current study streak"
        icon={Flame}
        variant="warning"
      />

    </div>
  );
}

export default AnalyticsStats;