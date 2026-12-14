import {
  Clock,
  BookOpen,
  Coffee,
  CalendarDays,
} from "lucide-react";

import StatsCard from "../dashboard/StatsCard";

import {
  getPlanStatistics,
} from "../../utils/plannerUtils";

import {
  formatStudyDuration,
} from "../../utils/productivityUtils";

function PlannerStats({ plan }) {
  const stats = getPlanStatistics(plan);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

      <StatsCard
        title="Available Time"
        value={formatStudyDuration(
          plan.availableMinutes
        )}
        icon={Clock}
        description="Total time budget"
        variant="primary"
      />

      <StatsCard
        title="Planned Study"
        value={formatStudyDuration(
          stats.studyMinutes
        )}
        icon={BookOpen}
        description="Allocated study time"
        variant="success"
      />

      <StatsCard
        title="Study Blocks"
        value={stats.totalBlocks}
        icon={CalendarDays}
        description="Scheduled activities"
        variant="primary"
      />

      <StatsCard
        title="Break Time"
        value={formatStudyDuration(
          stats.breakMinutes
        )}
        icon={Coffee}
        description="Scheduled rest"
        variant="warning"
      />

    </div>
  );
}

export default PlannerStats;