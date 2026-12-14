
import useAcademic from "../../hooks/useAcademic";

import Badge from "../../components/ui/Badge";

import AcademicStats from "../../components/academic/AcademicStats";
import SubjectOverview from "../../components/academic/SubjectOverview";
import AttendanceAlert from "../../components/academic/AttendanceAlert";
import AttendanceChart from "../../components/academic/AttendanceChart";
import SemesterPerformance from "../../components/academic/SemesterPerformance";
import AcademicDeadlines from "../../components/academic/AcademicDeadlines";
import AcademicQuickActions from "../../components/academic/AcademicQuickActions";

function AcademicOverview() {
  const { data, semesters } = useAcademic();

  const {
    semester,
    statistics,
    subjects,
    exams,
    assignments,
    attendanceTarget,
  } = data;

  return (
    <div className="space-y-4 lg:space-y-6 min-w-0">

      {/* Semester Heading */}

      <div className="flex flex-wrap items-center
        justify-between gap-3">

        <div>

          <h2 className="text-xl font-semibold">
            Semester {semester.number} Overview
          </h2>

          <p className="text-sm text-text-secondary mt-1">
            Monitor your academic performance.
          </p>

        </div>

        <Badge
          variant={
            semester.status === "active"
              ? "success"
              : "neutral"
          }
        >
          {semester.status === "active"
            ? "Active Semester"
            : "Completed Semester"}
        </Badge>

      </div>

      {/* Academic Statistics */}

      <AcademicStats
        statistics={statistics}
        attendanceTarget={attendanceTarget}
      />

      {/* Attendance Risk Warning */}

      <AttendanceAlert
        subjects={subjects}
        attendanceTarget={attendanceTarget}
      />

      {/* Subject Overview */}

      <SubjectOverview
        subjects={subjects}
        attendanceTarget={attendanceTarget}
      />

      {/* Academic Analytics */}

      <div className="grid grid-cols-1
        xl:grid-cols-2 gap-4 lg:gap-6">

        <AttendanceChart
          subjects={subjects}
          attendanceTarget={attendanceTarget}
        />

        <SemesterPerformance
          semesters={semesters}
        />

      </div>

      {/* Pending Academic Work */}

      <AcademicDeadlines
        exams={exams}
        assignments={assignments}
        subjects={subjects}
      />

      {/* Academic Quick Actions */}

      <AcademicQuickActions />

    </div>
  );
}

export default AcademicOverview;
