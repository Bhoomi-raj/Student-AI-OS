import {
  CalendarDays,
  Clock,
  BellRing,
  CircleCheck,
} from "lucide-react";

import StatsCard from "../dashboard/StatsCard";

function ReminderStats({ statistics }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

      <StatsCard
        title="Today's Reminders"
        value={statistics.today}
        description="Remaining today"
        icon={CalendarDays}
        variant="primary"
      />

      <StatsCard
        title="Upcoming"
        value={statistics.upcoming}
        description="Future reminders"
        icon={Clock}
        variant="warning"
      />

      <StatsCard
        title="Overdue"
        value={statistics.overdue}
        description="Require attention"
        icon={BellRing}
        variant="danger"
      />

      <StatsCard
        title="Completed"
        value={statistics.completed}
        description="Successfully completed"
        icon={CircleCheck}
        variant="success"
      />

    </div>
  );
}

export default ReminderStats;