
import { useState } from "react";

import {
  FileText,
  CalendarDays,
  Clock,
  Pencil,
  Trash2,
} from "lucide-react";

import Card from "../ui/Card";
import Badge from "../ui/Badge";

import {
  assignmentStatuses,
} from "../../constants/assignmentOptions";

import {
  isAssignmentOverdue,
  isAssignmentCompleted,
  getAssignmentDeadlineLabel,
} from "../../utils/assignmentUtils";

import {
  formatAttendanceDate,
} from "../../utils/attendanceUtils";

function AssignmentCard({
  assignment,
  subject,
  onEdit,
  onDelete,
  onStatusChange,
  saving = false,
}) {
  const [error, setError] = useState("");

  const overdue = isAssignmentOverdue(assignment);

  const completed =
    isAssignmentCompleted(assignment);

  const color = subject?.color || "#2563EB";

  async function handleStatusChange(status) {
    try {
      setError("");

      await onStatusChange(
        assignment.id,
        status
      );
    } catch (error) {
      setError(error.message);
    }
  }

  return (
    <Card className="space-y-4">

      <div className="flex items-start gap-3">

        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
          style={{
            color,
            backgroundColor: `${color}18`,
          }}
        >
          <FileText size={23} />
        </div>

        <div className="flex-1 min-w-0">

          <h3 className="font-semibold break-words">
            {assignment.title}
          </h3>

          <p className="text-xs text-text-secondary mt-1">
            {subject?.name || "Unknown Subject"}
          </p>

        </div>

        <Badge
          variant={
            assignment.priority === "high"
              ? "danger"
              : assignment.priority === "medium"
              ? "warning"
              : "success"
          }
          className="capitalize"
        >
          {assignment.priority}
        </Badge>

      </div>

      {assignment.description && (

        <p className="text-sm text-text-secondary whitespace-pre-wrap break-words">
          {assignment.description}
        </p>

      )}

      <div className="bg-background rounded-lg p-3 space-y-2">

        <div className="flex items-center gap-2 text-sm">

          <CalendarDays size={16} />

          <span className={
            overdue
              ? "text-danger font-semibold"
              : completed
              ? "text-success"
              : "text-primary"
          }>
            {getAssignmentDeadlineLabel(assignment)}
          </span>

        </div>

        <p className="text-xs text-text-secondary">
          Deadline:{" "}
          {formatAttendanceDate(assignment.dueDate)}
        </p>

        <div className="flex items-center gap-2 text-xs text-text-secondary">

          <Clock size={15} />

          {assignment.estimatedHours} estimated hours

        </div>

      </div>

      {assignment.submittedDate && (

        <p className="text-xs text-success">
          Submitted on{" "}
          {formatAttendanceDate(
            assignment.submittedDate
          )}
        </p>

      )}

      {overdue && (
        <Badge variant="danger">
          Overdue
        </Badge>
      )}

      <div className="flex items-center gap-2 border-t border-border pt-3">

        <select
          aria-label={`Status of ${assignment.title}`}
          value={assignment.status}
          disabled={saving}
          onChange={(event) =>
            handleStatusChange(event.target.value)
          }
          className="flex-1 min-w-0 border border-border bg-surface rounded-lg px-2 py-2 text-sm"
        >

          {assignmentStatuses.map((status) => (

            <option
              key={status.value}
              value={status.value}
            >
              {status.label}
            </option>

          ))}

        </select>

        <button
          type="button"
          aria-label="Edit assignment"
          disabled={saving}
          onClick={() => onEdit(assignment)}
          className="p-2 rounded-lg text-primary hover:bg-primary-light"
        >
          <Pencil size={17} />
        </button>

        <button
          type="button"
          aria-label="Delete assignment"
          disabled={saving}
          onClick={() => onDelete(assignment)}
          className="p-2 rounded-lg text-danger hover:bg-danger-light"
        >
          <Trash2 size={17} />
        </button>

      </div>

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

    </Card>
  );
}

export default AssignmentCard;
