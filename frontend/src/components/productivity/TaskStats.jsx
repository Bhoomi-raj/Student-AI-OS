
import {
  ListTodo,
  Clock,
  Activity,
  CircleCheck,
} from "lucide-react";

import StatsCard from "../dashboard/StatsCard";

function TaskStats({ statistics }) {
  return (
    <div className="grid grid-cols-1 min-[400px]:grid-cols-2 xl:grid-cols-4 gap-4">

      <StatsCard
        title="Total Tasks"
        value={statistics.total}
        description="All recorded tasks"
        icon={ListTodo}
        variant="primary"
      />

      <StatsCard
        title="Pending"
        value={statistics.pending}
        description={`${statistics.overdue} overdue tasks overall`}
        icon={Clock}
        variant="warning"
      />

      <StatsCard
        title="In Progress"
        value={statistics.inProgress}
        description="Currently working on"
        icon={Activity}
        variant="primary"
      />

      <StatsCard
        title="Completed"
        value={statistics.completed}
        description={`${statistics.completionRate}% completion rate`}
        icon={CircleCheck}
        variant="success"
      />

    </div>
  );
}

export default TaskStats;
