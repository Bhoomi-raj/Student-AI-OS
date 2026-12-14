import {
  Timer,
  CircleCheck,
  Flame,
} from "lucide-react";

import StatsCard from "../dashboard/StatsCard";

import {
  getLocalDate,
} from "../../utils/attendanceUtils";

import {
  formatStudyDuration,
  getStudyStreak,
} from "../../utils/productivityUtils";

function FocusStats({ sessions = [] }) {
  const today = getLocalDate();

  const todaySessions = sessions.filter(
    (session) => session.date === today
  );

  const totalMinutes = todaySessions.reduce(
    (sum, session) =>
      sum + session.durationMinutes,
    0
  );

  const pomodoros = todaySessions.filter(
    (session) =>
      session.source === "pomodoro"
  ).length;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

      <StatsCard
        title="Study Today"
        value={formatStudyDuration(totalMinutes)}
        description="Total recorded study time"
        icon={Timer}
        variant="primary"
      />

      <StatsCard
        title="Pomodoros Today"
        value={pomodoros}
        description="Completed focus sessions"
        icon={CircleCheck}
        variant="success"
      />

      <StatsCard
        title="Study Streak"
        value={getStudyStreak(sessions)}
        suffix="days"
        description="Consecutive study days"
        icon={Flame}
        variant="warning"
      />

    </div>
  );
}

export default FocusStats;