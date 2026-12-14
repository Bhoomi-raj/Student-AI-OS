
import { ShieldAlert } from "lucide-react";

import Card from "../ui/Card";
import Badge from "../ui/Badge";
import ProgressBar from "../ui/ProgressBar";
import SectionHeader from "../ui/SectionHeader";
import EmptyState from "../ui/EmptyState";

const riskOptions = {
  high: {
    label: "High Risk",
    variant: "danger",
  },
  medium: {
    label: "Monitor",
    variant: "warning",
  },
  safe: {
    label: "Safe",
    variant: "success",
  },
  unknown: {
    label: "No Data",
    variant: "neutral",
  },
};

function SubjectRiskTable({ subjects = [] }) {
  const sortedSubjects = [...subjects].sort(
    (a, b) =>
      (a.attendance ?? Infinity) -
      (b.attendance ?? Infinity)
  );

  return (
    <Card>

      <SectionHeader
        title="Subject Risk Analysis"
        subtitle="Identify subjects requiring attention"
        icon={ShieldAlert}
        actionLabel="Attendance"
        actionPath="/academics/attendance"
      />

      {subjects.length === 0 ? (

        <EmptyState
          title="No subjects available"
          description="Add subjects to generate academic risk analysis."
        />

      ) : (

        <div className="overflow-x-auto mt-5">

          <table className="w-full min-w-[650px] text-sm">

            <thead className="bg-background text-text-secondary">

              <tr>
                <th className="text-left p-3">
                  Subject
                </th>

                <th className="text-left p-3">
                  Attendance
                </th>

                <th className="text-left p-3">
                  Classes
                </th>

                <th className="text-left p-3">
                  Risk Level
                </th>

                <th className="text-left p-3">
                  Recovery
                </th>
              </tr>

            </thead>

            <tbody>

              {sortedSubjects.map((subject) => {
                const risk =
                  riskOptions[subject.risk];

                return (

                  <tr
                    key={subject.id}
                    className="border-b border-border last:border-0"
                  >

                    <td className="p-3">

                      <p className="font-medium">
                        {subject.name}
                      </p>

                      <p className="text-xs text-text-secondary">
                        {subject.code}
                      </p>

                    </td>

                    <td className="p-3 min-w-32">

                      {subject.attendance === null ? (
                        "—"
                      ) : (

                        <>

                          <p className="font-medium mb-2">
                            {subject.attendance.toFixed(1)}%
                          </p>

                          <ProgressBar
                            value={subject.attendance}
                            variant={risk.variant}
                          />

                        </>

                      )}

                    </td>

                    <td className="p-3">
                      {subject.attendedClasses}
                      {" / "}
                      {subject.totalClasses}
                    </td>

                    <td className="p-3">

                      <Badge variant={risk.variant}>
                        {risk.label}
                      </Badge>

                    </td>

                    <td className="p-3">

                      {subject.classesNeeded !== null
                        ? `${subject.classesNeeded} classes`
                        : "—"}

                    </td>

                  </tr>

                );
              })}

            </tbody>

          </table>

        </div>

      )}

    </Card>
  );
}

export default SubjectRiskTable;
