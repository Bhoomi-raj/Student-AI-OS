
import {
  Pencil,
  Trash2,
  ClipboardList,
} from "lucide-react";

import Card from "../ui/Card";
import Badge from "../ui/Badge";
import EmptyState from "../ui/EmptyState";
import SectionHeader from "../ui/SectionHeader";

import {
  calculatePercentage,
  calculateGrade,
} from "../../utils/marksUtils";

function MarksTable({
  marks = [],
  subjects = [],
  exams = [],
  onEdit,
  onDelete,
  saving = false,
}) {
  return (
    <Card>

      <SectionHeader
        title="Examination Results"
        subtitle="Manage recorded examination marks"
        icon={ClipboardList}
      />

      {marks.length === 0 ? (

        <EmptyState
          icon={ClipboardList}
          title="No marks recorded"
          description="Add marks for a completed examination."
        />

      ) : (

        <div className="overflow-x-auto">

          <table className="w-full text-sm text-left min-w-[750px]">

            <thead className="bg-background text-text-secondary">

              <tr>
                <th className="p-3">Subject</th>
                <th className="p-3">Exam</th>
                <th className="p-3">Marks</th>
                <th className="p-3">Percentage</th>
                <th className="p-3">Grade</th>
                <th className="p-3">Status</th>
                <th className="p-3">Actions</th>
              </tr>

            </thead>

            <tbody>

              {marks.map((mark) => {
                const subject = subjects.find(
                  (item) => item.id === mark.subjectId
                );

                const exam = exams.find(
                  (item) => item.id === mark.examId
                );

                const percentage = calculatePercentage(
                  mark.obtainedMarks,
                  mark.totalMarks
                );

                const grade = calculateGrade(percentage);

                return (
                  <tr
                    key={mark.id}
                    className="border-b border-border hover:bg-background"
                  >

                    <td className="p-3">

                      <p className="font-medium">
                        {subject?.name || "Unknown Subject"}
                      </p>

                      <p className="text-xs text-text-secondary">
                        {subject?.code}
                      </p>

                    </td>

                    <td className="p-3">
                      {exam?.type || "Examination"}
                    </td>

                    <td className="p-3 font-semibold">
                      {mark.obtainedMarks}/{mark.totalMarks}
                    </td>

                    <td className="p-3">
                      {percentage?.toFixed(1) ?? "N/A"}%
                    </td>

                    <td className="p-3">

                      <Badge
                        variant={
                          grade.point === 0
                            ? "danger"
                            : grade.point >= 8
                            ? "success"
                            : "warning"
                        }
                      >
                        {grade.grade}
                      </Badge>

                    </td>

                    <td className="p-3">

                      <Badge
                        variant={
                          grade.point === null
                            ? "neutral"
                            : grade.point > 0
                            ? "success"
                            : "danger"
                        }
                      >
                        {grade.point === null
                          ? "N/A"
                          : grade.point > 0
                          ? "Pass"
                          : "Fail"}
                      </Badge>

                    </td>

                    <td className="p-3">

                      <div className="flex gap-2">

                        <button
                          type="button"
                          aria-label="Edit marks"
                          disabled={saving}
                          onClick={() => onEdit(mark)}
                          className="p-2 rounded-lg text-primary hover:bg-primary-light"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          aria-label="Delete marks"
                          disabled={saving}
                          onClick={() => onDelete(mark)}
                          className="p-2 rounded-lg text-danger hover:bg-danger-light"
                        >
                          <Trash2 size={17} />
                        </button>

                      </div>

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

export default MarksTable;
