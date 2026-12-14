import {
  Layers,
  CalendarDays,
  CircleCheck,
  GraduationCap,
} from "lucide-react";

import StatsCard from "../dashboard/StatsCard";

import {
  getSemesterStatistics,
} from "../../utils/semesterUtils";

function SemesterStats({
  semesters = [],
  cgpa,
}) {
  const stats = getSemesterStatistics(semesters);

  return (
    <div className="grid grid-cols-1 min-[400px]:grid-cols-2 xl:grid-cols-4 gap-4">

      <StatsCard
        title="Total Semesters"
        value={stats.total}
        description="Academic journey"
        icon={Layers}
        variant="primary"
      />

      <StatsCard
        title="Active Semester"
        value={stats.activeSemester?.number ?? "—"}
        description="Current academic term"
        icon={CalendarDays}
        variant="primary"
      />

      <StatsCard
        title="Completed"
        value={stats.completed}
        description={`${stats.upcoming} upcoming`}
        icon={CircleCheck}
        variant="success"
      />

      <StatsCard
        title="Overall CGPA"
        value={cgpa ?? "—"}
        description="Recorded cumulative performance"
        icon={GraduationCap}
        variant="warning"
      />

    </div>
  );
}

export default SemesterStats;