
import { Pencil, Trash2 } from "lucide-react";

import Card from "../ui/Card";
import Badge from "../ui/Badge";

import {
  calculateAttendance,
  getAttendanceVariant,
} from "../../utils/academicUtils";

function SubjectTable({
  subjects,
  attendanceTarget,
  onEdit,
  onDelete,
}) {
  return (
    <Card className="overflow-hidden">

      <div className="overflow-x-auto">

        <table className="w-full text-left
          text-sm whitespace-nowrap">

          <thead className="bg-background">

            <tr className="text-text-secondary">

              {[
                "Subject",
                "Faculty",
                "Credits",
                "Type",
                "Attendance",
                "Actions",
              ].map((heading) => (
                <th
                  key={heading}
                  scope="col"
                  className="px-4 py-3 font-medium"
                >
                  {heading}
                </th>
              ))}

            </tr>

          </thead>

          <tbody>

            {subjects.map((subject) => {
              const attendance = calculateAttendance(
                subject.attendedClasses,
                subject.totalClasses
              );

              return (
                <tr
                  key={subject.id}
                  className="border-b border-border
                    last:border-b-0 hover:bg-background"
                >

                  <td className="px-4 py-4">

                    <div className="flex items-center gap-3">

                      <span
                        className="w-2 h-9 rounded-full"
                        style={{ backgroundColor: subject.color }}
                      />

                      <div>
                        <p className="font-semibold">
                          {subject.name}
                        </p>

                        <p className="text-xs text-text-secondary mt-1">
                          {subject.code}
                        </p>
                      </div>

                    </div>

                  </td>

                  <td className="px-4 py-4">
                    {subject.faculty}
                  </td>

                  <td className="px-4 py-4">
                    {subject.credits}
                  </td>

                  <td className="px-4 py-4 capitalize">
                    {subject.type}
                  </td>

                  <td className="px-4 py-4">

                    <Badge
                      variant={getAttendanceVariant(
                        attendance,
                        attendanceTarget
                      )}
                    >
                      {attendance === null
                        ? "N/A"
                        : `${attendance.toFixed(1)}%`}
                    </Badge>

                  </td>

                  <td className="px-4 py-4">

                    <div className="flex items-center gap-2">

                      <button
                        type="button"
                        aria-label={`Edit ${subject.name}`}
                        onClick={() => onEdit(subject)}
                        className="p-2 rounded-lg
                          text-primary hover:bg-primary-light"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        aria-label={`Delete ${subject.name}`}
                        onClick={() => onDelete(subject)}
                        className="p-2 rounded-lg
                          text-danger hover:bg-danger-light"
                      >
                        <Trash2 size={16} />
                      </button>

                    </div>

                  </td>

                </tr>
              );
            })}

          </tbody>

        </table>

      </div>

    </Card>
  );
}

export default SubjectTable;
