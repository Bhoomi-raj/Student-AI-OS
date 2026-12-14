
import {
  CalendarCheck,
  GraduationCap,
  TriangleAlert,
  Target,
} from "lucide-react";

import StatsCard from "../dashboard/StatsCard";

function AnalyticsStats({ analytics }) {
  return (
    <div className="grid grid-cols-1 min-[400px]:grid-cols-2 xl:grid-cols-4 gap-4">

      <StatsCard
        title="Overall Attendance"
        value={
          analytics.attendance === null
            ? "—"
            : `${analytics.attendance.toFixed(1)}%`
        }
        description={`Target: ${analytics.attendanceTarget}%`}
        icon={CalendarCheck}
        variant={
          analytics.attendance !== null &&
          analytics.attendance <
            analytics.attendanceTarget
            ? "danger"
            : "success"
        }
      />

      <StatsCard
        title="Overall CGPA"
        value={
          analytics.cgpa === null
            ? "—"
            : Number(analytics.cgpa).toFixed(2)
        }
        description="Cumulative performance"
        icon={GraduationCap}
        variant="primary"
      />

      <StatsCard
        title="Subjects at Risk"
        value={analytics.highRiskSubjects}
        description={`${analytics.mediumRiskSubjects} require monitoring`}
        icon={TriangleAlert}
        variant={
          analytics.highRiskSubjects > 0
            ? "danger"
            : "success"
        }
      />

      <StatsCard
        title="Exam Readiness"
        value={
          analytics.exams.averagePreparation === null
            ? "—"
            : `${analytics.exams.averagePreparation.toFixed(1)}%`
        }
        description={`${analytics.exams.upcoming} upcoming exams`}
        icon={Target}
        variant="warning"
      />

    </div>
  );
}

export default AnalyticsStats;
