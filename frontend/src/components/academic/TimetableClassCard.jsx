
import {
  Clock,
  MapPin,
  User,
  Pencil,
  Trash2,
  CalendarCheck,
} from "lucide-react";

import Badge from "../ui/Badge";
import Button from "../ui/Button";

import { formatTime } from "../../utils/dateUtils";

function TimetableClassCard({
  entry,
  subject,
  status = "scheduled",
  attendanceRecord,
  onEdit,
  onDelete,
  onMarkAttendance,
  saving = false,
}) {
  const color = subject?.color || "#2563EB";

  return (
    <article
      className="border border-border
        rounded-xl p-4 space-y-3
        bg-surface min-w-0"
      style={{ borderLeft: `4px solid ${color}` }}
    >

      <div className="flex items-start
        justify-between gap-2">

        <div className="min-w-0">

          <p
            className="text-xs font-medium"
            style={{ color }}
          >
            {subject?.code || "Subject"}
          </p>

          <h3 className="font-semibold text-sm mt-1">
            {subject?.name || "Unknown Subject"}
          </h3>

        </div>

        <Badge
          variant={
            entry.type === "practical"
              ? "info"
              : "neutral"
          }
          className="capitalize"
        >
          {entry.type}
        </Badge>

      </div>

      <div className="space-y-2
        text-xs text-text-secondary">

        <div className="flex items-center gap-2">
          <Clock size={14} />
          {formatTime(entry.startTime)}
          {" - "}
          {formatTime(entry.endTime)}
        </div>

        <div className="flex items-center gap-2">
          <MapPin size={14} />
          {entry.room}
        </div>

        <div className="flex items-center gap-2">
          <User size={14} />
          {subject?.faculty || "Not assigned"}
        </div>

      </div>

      {status !== "scheduled" && (
        <Badge
          variant={
            status === "ongoing"
              ? "success"
              : status === "upcoming"
              ? "primary"
              : "neutral"
          }
          className="capitalize"
        >
          {status}
        </Badge>
      )}

      <div className="flex flex-wrap items-center
        gap-2 border-t border-border pt-3">

        {attendanceRecord ? (

          <Badge
            variant={
              attendanceRecord.status === "present"
                ? "success"
                : "danger"
            }
            className="capitalize"
          >
            {attendanceRecord.status}
          </Badge>

        ) : onMarkAttendance && (
          <Button
            variant="secondary"
            size="sm"
            icon={CalendarCheck}
            disabled={saving}
            onClick={() => onMarkAttendance(entry)}
          >
            Attendance
          </Button>
        )}

        <div className="flex gap-1 ml-auto">

          <button
            type="button"
            aria-label="Edit class"
            disabled={saving}
            onClick={() => onEdit(entry)}
            className="p-2 rounded-lg
              text-primary hover:bg-primary-light"
          >
            <Pencil size={15} />
          </button>

          <button
            type="button"
            aria-label="Delete class"
            disabled={saving}
            onClick={() => onDelete(entry)}
            className="p-2 rounded-lg
              text-danger hover:bg-danger-light"
          >
            <Trash2 size={15} />
          </button>

        </div>

      </div>

    </article>
  );
}

export default TimetableClassCard;
