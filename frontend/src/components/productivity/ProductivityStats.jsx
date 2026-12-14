import {
  ListTodo,
  Timer,
  Flame,
  Target,
} from "lucide-react";

import StatsCard from "../dashboard/StatsCard";

import {
  formatStudyDuration,
} from "../../utils/productivityUtils";

function ProductivityStats({ statistics }) {
  return (
    <div className="grid grid-cols-1 min-[400px]:grid-cols-2 xl:grid-cols-4 gap-4">

      <StatsCard
        title="Pending Tasks"
        value={statistics.pendingTasks}
        description={`${statistics.completedTasks} completed`}
        icon={ListTodo}
        variant="primary"
      />

      <StatsCard
        title="Study Today"
        value={formatStudyDuration(statistics.todayMinutes)}
        description="Recorded study duration"
        icon={Timer}
        variant="success"
      />

      <StatsCard
        title="Study Streak"
        value={statistics.streak}
        suffix="days"
        description="Consecutive study days"
        icon={Flame}
        variant="warning"
      />

      <StatsCard
        title="Active Goals"
        value={statistics.activeGoals}
        description="Goals in progress"
        icon={Target}
        variant="primary"
      />

    </div>
  );
}

export default ProductivityStats;