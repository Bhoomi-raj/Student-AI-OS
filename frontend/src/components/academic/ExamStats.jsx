
import {
  ClipboardList,
  CalendarDays,
  CircleCheck,
  TriangleAlert,
} from "lucide-react";

import StatsCard from "../dashboard/StatsCard";

import {
  getDaysRemaining,
} from "../../utils/examUtils";

function ExamStats({ exams = [] }) {
  const upcoming = exams.filter(
    (exam) => exam.status === "upcoming"
  );

  const past = exams.filter(
    (exam) => exam.status === "completed"
  );

  const urgent = upcoming.filter((exam) => {
    const days = getDaysRemaining(exam.date);

    return days !== null &&
      days >= 0 &&
      days <= 3;
  });

  return (
    <div className="grid grid-cols-1 min-[400px]:grid-cols-2 xl:grid-cols-4 gap-4">

      <StatsCard
        title="Total Exams"
        value={exams.length}
        description="Scheduled examinations"
        icon={ClipboardList}
        variant="primary"
      />

      <StatsCard
        title="Upcoming Exams"
        value={upcoming.length}
        description="Upcoming examinations"
        icon={CalendarDays}
        variant="primary"
      />

      <StatsCard
        title="Past Exams"
        value={past.length}
        description="Past or result-recorded exams"
        icon={CircleCheck}
        variant="success"
      />

      <StatsCard
        title="Urgent Exams"
        value={urgent.length}
        description="Within the next 3 days"
        icon={TriangleAlert}
        variant="warning"
      />

    </div>
  );
}

export default ExamStats;
