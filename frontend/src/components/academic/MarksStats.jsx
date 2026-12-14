
import {
  GraduationCap,
  ChartColumn,
  Target,
  CircleCheck,
} from "lucide-react";

import StatsCard from "../dashboard/StatsCard";

function MarksStats({
  statistics,
  cgpa,
  officialSGPA,
}) {
  const sgpa = officialSGPA ?? statistics.sgpa;

  return (
    <div className="grid grid-cols-1 min-[400px]:grid-cols-2 xl:grid-cols-4 gap-4">

      <StatsCard
        title="Current CGPA"
        value={cgpa == null ? "N/A" : cgpa.toFixed(2)}
        description="Completed semesters"
        icon={GraduationCap}
        variant="primary"
      />

      <StatsCard
        title={
          officialSGPA != null
            ? "Semester SGPA"
            : "Estimated SGPA"
        }
        value={sgpa == null ? "N/A" : sgpa.toFixed(2)}
        description={
          officialSGPA != null
            ? "Recorded semester result"
            : `${statistics.gradedSubjects}/${statistics.totalSubjects} subjects assessed`
        }
        icon={ChartColumn}
        variant="success"
      />

      <StatsCard
        title="Overall Percentage"
        value={
          statistics.averagePercentage === null
            ? "N/A"
            : `${statistics.averagePercentage.toFixed(1)}%`
        }
        description="Recorded assessments"
        icon={Target}
        variant="primary"
      />

      <StatsCard
        title="Subjects Passing"
        value={`${statistics.passingSubjects}/${statistics.gradedSubjects}`}
        description="Based on recorded marks"
        icon={CircleCheck}
        variant="success"
      />

    </div>
  );
}

export default MarksStats;
