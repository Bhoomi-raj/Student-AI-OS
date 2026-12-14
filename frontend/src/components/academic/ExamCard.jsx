
import {
  BookOpen,
  CalendarDays,
  Clock,
  MapPin,
  Pencil,
  Trash2,
} from "lucide-react";

import Card from "../ui/Card";
import Badge from "../ui/Badge";

import {
  getDaysRemaining,
  getCountdownLabel,
} from "../../utils/examUtils";

import {
  formatAttendanceDate,
} from "../../utils/attendanceUtils";

import { formatTime } from "../../utils/dateUtils";

function ExamCard({
  exam,
  subject,
  onEdit,
  onDelete,
  saving = false,
}) {
  const days = getDaysRemaining(exam.date);
  const status = exam.status || "upcoming";
  const color = subject?.color || "#2563EB";

  return (
    <Card className="space-y-4">

      <div className="flex items-start gap-3">

        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
          style={{
            backgroundColor: `${color}18`,
            color,
          }}
        >
          <BookOpen size={23} />
        </div>

        <div className="flex-1 min-w-0">

          <h3 className="font-semibold break-words">
            {exam.name || exam.type}
          </h3>

          <p className="text-xs text-text-secondary mt-1">
            {subject?.name || "Unknown Subject"}
          </p>

          <p className="text-xs text-text-muted mt-1">
            {subject?.code} · {exam.type}
          </p>

        </div>

        <Badge
          variant={
            status === "completed"
              ? "success"
              : "primary"
          }
        >
          {status === "completed"
            ? "Past Exam"
            : "Upcoming"}
        </Badge>

      </div>

      {status === "upcoming" && (
        <div className="bg-background rounded-lg p-3">

          <p className={`font-bold ${
            days <= 3
              ? "text-danger"
              : "text-primary"
          }`}>
            {getCountdownLabel(days)}
          </p>

        </div>
      )}

      <div className="space-y-2 text-sm text-text-secondary">

        <div className="flex items-center gap-2">
          <CalendarDays size={15} />
          {formatAttendanceDate(exam.date)}
        </div>

        <div className="flex items-center gap-2">
          <Clock size={15} />

          {exam.startTime && exam.endTime
            ? `${formatTime(exam.startTime)} - ${formatTime(exam.endTime)}`
            : "Time not specified"}
        </div>

        <div className="flex items-center gap-2">
          <MapPin size={15} />
          {exam.room || "Room not specified"}
        </div>

        <p>Total Marks: {exam.totalMarks}</p>

        <p>
          Passing Marks:{" "}
          {exam.passingMarks ?? "Not specified"}
        </p>

      </div>

      {exam.syllabus && (
        <div className="bg-background rounded-lg p-3">

          <p className="text-xs font-semibold mb-1">
            Syllabus
          </p>

          <p className="text-xs text-text-secondary whitespace-pre-wrap">
            {exam.syllabus}
          </p>

        </div>
      )}

      <div className="flex justify-end gap-2 border-t border-border pt-3">

        <button
          type="button"
          aria-label="Edit exam"
          disabled={saving}
          onClick={() => onEdit(exam)}
          className="p-2 rounded-lg text-primary hover:bg-primary-light"
        >
          <Pencil size={17} />
        </button>

        <button
          type="button"
          aria-label="Delete exam"
          disabled={saving}
          onClick={() => onDelete(exam)}
          className="p-2 rounded-lg text-danger hover:bg-danger-light"
        >
          <Trash2 size={17} />
        </button>

      </div>

    </Card>
  );
}

export default ExamCard;
