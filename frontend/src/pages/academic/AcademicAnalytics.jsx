
import { useMemo } from "react";

import {
  ChartColumn,
} from "lucide-react";

import useAcademic from "../../hooks/useAcademic";

import Badge from "../../components/ui/Badge";

import AnalyticsStats from "../../components/academic/AnalyticsStats";
import ExamReadinessChart from "../../components/academic/ExamReadinessChart";
import AssignmentAnalytics from "../../components/academic/AssignmentAnalytics";
import SubjectRiskTable from "../../components/academic/SubjectRiskTable";
import AcademicInsights from "../../components/academic/AcademicInsights";
import MarksAnalytics from "../../components/academic/MarksAnalytics";

import AttendanceChart from "../../components/academic/AttendanceChart";
import SemesterPerformance from "../../components/academic/SemesterPerformance";

import {
  getAcademicAnalytics,
  generateAcademicInsights,
} from "../../utils/analyticsUtils";

function AcademicAnalytics() {
  const { data, semesters } = useAcademic();

  const analytics = useMemo(
    () => getAcademicAnalytics(data),
    [data]
  );

  const insights = useMemo(
    () =>
      generateAcademicInsights(
        analytics,
        semesters,
        data?.subjects ?? []
      ),
    [analytics, semesters, data]
  );

  return (
    <div className="space-y-6 min-w-0">

      {/* HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h2 className="text-xl font-bold flex items-center gap-2">

            <ChartColumn
              size={23}
              className="text-primary"
            />

            Academic Analytics

          </h2>

          <p className="text-sm text-text-secondary mt-1">
            Understand your performance and identify
            opportunities for improvement.
          </p>

        </div>

        <Badge variant="primary">
          Semester {data.semester.number}
        </Badge>

      </div>

      {/* KEY STATISTICS */}

      <AnalyticsStats analytics={analytics} />

      {/* ATTENDANCE AND SGPA */}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        <AttendanceChart
          subjects={data.subjects}
          attendanceTarget={
            analytics.attendanceTarget
          }
        />

        <SemesterPerformance
          semesters={semesters}
        />

      </div>

      {/* SUBJECT RISK ANALYSIS */}

      <SubjectRiskTable
        subjects={analytics.subjects}
      />

      {/* EXAMS AND ASSIGNMENTS */}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        <ExamReadinessChart
          exams={analytics.exams.exams}
          subjects={data.subjects}
        />

        <AssignmentAnalytics
          statistics={analytics.assignments}
        />

      </div>

      {/* MARKS ANALYSIS */}

      <MarksAnalytics
        marks={data.marks ?? []}
        subjects={data.subjects}
      />

      {/* PERSONALIZED INSIGHTS */}

      <AcademicInsights insights={insights} />

    </div>
  );
}

export default AcademicAnalytics;
