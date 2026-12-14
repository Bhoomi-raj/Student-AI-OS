import {
  Target,
  Activity,
  CircleCheck,
  Clock,
} from "lucide-react";

import StatsCard from "../dashboard/StatsCard";

function GoalStats({ statistics }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

      <StatsCard
        title="Total Goals"
        value={statistics.total}
        description="All personal goals"
        icon={Target}
        variant="primary"
      />

      <StatsCard
        title="Active Goals"
        value={statistics.active}
        description="Currently in progress"
        icon={Activity}
        variant="primary"
      />

      <StatsCard
        title="Completed"
        value={statistics.completed}
        description="Successfully achieved"
        icon={CircleCheck}
        variant="success"
      />

      <StatsCard
        title="Overdue"
        value={statistics.overdue}
        description="Require your attention"
        icon={Clock}
        variant="danger"
      />

    </div>
  );
}

export default GoalStats;