import {
  Timer,
  CalendarDays,
  BookOpen,
  Flame,
} from "lucide-react";

import StatsCard from "../dashboard/StatsCard";

import {
  formatStudyDuration,
} from "../../utils/productivityUtils";

function SessionStats({ statistics }) {
  return (
    <div className="grid grid-cols-1 min-[400px]:grid-cols-2 xl:grid-cols-4 gap-4">

      <StatsCard
        title="Study Today"
        value={formatStudyDuration(
          statistics.todayMinutes
        )}
        description={`${statistics.todaySessions} sessions today`}
        icon={Timer}
        variant="primary"
      />

      <StatsCard
        title="Last 7 Days"
        value={formatStudyDuration(
          statistics.weeklyMinutes
        )}
        description="Rolling seven-day study time"
        icon={CalendarDays}
        variant="success"
      />

      <StatsCard
        title="Total Sessions"
        value={statistics.totalSessions}
        description="Manual and Pomodoro sessions"
        icon={BookOpen}
        variant="primary"
      />

      <StatsCard
        title="Study Streak"
        value={statistics.streak}
        suffix="days"
        description="Consecutive study days"
        icon={Flame}
        variant="warning"
      />

    </div>
  );
}

export default SessionStats;