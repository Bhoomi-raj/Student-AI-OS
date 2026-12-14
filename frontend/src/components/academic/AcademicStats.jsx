
import {
  CalendarCheck,
  CalendarDays,
  CircleCheck,
  CircleX,
} from "lucide-react";

import StatsCard from "../dashboard/StatsCard";

import {
  getAttendanceSummary,
} from "../../utils/attendanceUtils";

function AttendanceStats({
  subjects,
  attendanceTarget = 75,
}) {
  const summary = getAttendanceSummary(subjects);

  return (
    <div className="grid grid-cols-1
      min-[400px]:grid-cols-2 xl:grid-cols-4 gap-4">

      <StatsCard
        title="Overall Attendance"
        value={
          summary.percentage === null
            ? "N/A"
            : `${summary.percentage.toFixed(1)}%`
        }
        description={`Target: ${attendanceTarget}%`}
        icon={CalendarCheck}
        variant={
          summary.percentage === null
            ? "primary"
            : summary.percentage < attendanceTarget
            ? "danger"
            : "success"
        }
      />

      <StatsCard
        title="Total Classes"
        value={summary.totalClasses}
        description="Conducted classes"
        icon={CalendarDays}
        variant="primary"
      />

      <StatsCard
        title="Attended Classes"
        value={summary.attendedClasses}
        description="Present in classes"
        icon={CircleCheck}
        variant="success"
      />

      <StatsCard
        title="Missed Classes"
        value={summary.missedClasses}
        description="Absent from classes"
        icon={CircleX}
        variant="danger"
      />

    </div>
  );
}

export default AttendanceStats;
