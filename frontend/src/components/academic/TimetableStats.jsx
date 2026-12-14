import {
  CalendarDays,
  Clock,
  CalendarCheck,
  FlaskConical,
} from "lucide-react";

import StatsCard from "../dashboard/StatsCard";

import {
  getTimetableStatistics,
} from "../../utils/timetableUtils";

function TimetableStats({ entries = [] }) {
  const stats = getTimetableStatistics(entries);

  return (
    <div className="grid grid-cols-1
      min-[400px]:grid-cols-2 xl:grid-cols-4 gap-4">

      <StatsCard
        title="Weekly Classes"
        value={stats.totalClasses}
        description="Scheduled sessions"
        icon={CalendarDays}
        variant="primary"
      />

      <StatsCard
        title="Weekly Hours"
        value={Number(stats.totalHours.toFixed(2))}
        suffix="h"
        description="Total class duration"
        icon={Clock}
        variant="primary"
      />

      <StatsCard
        title="Active Days"
        value={stats.activeDays}
        suffix="/ 7"
        description="Days with classes"
        icon={CalendarCheck}
        variant="success"
      />

      <StatsCard
        title="Practical Classes"
        value={stats.practicalClasses}
        description="Weekly practical sessions"
        icon={FlaskConical}
        variant="warning"
      />

    </div>
  );
}

export default TimetableStats;