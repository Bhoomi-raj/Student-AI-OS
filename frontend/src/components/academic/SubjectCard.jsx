
import {
  BookOpen,
  User,
  Layers,
} from "lucide-react";

import Card from "../ui/Card";
import Badge from "../ui/Badge";
import ProgressBar from "../ui/ProgressBar";

import {
  calculateAttendance,
  getAttendanceVariant,
} from "../../utils/academicUtils";

function SubjectCard({
  subject,
  attendanceTarget = 75,
  actions,
}) {
  const attendance = calculateAttendance(
    subject.attendedClasses,
    subject.totalClasses
  );

  const variant = getAttendanceVariant(
    attendance,
    attendanceTarget
  );

  const color = subject.color || "#2563EB";

  return (
    <Card className="h-full hover:shadow-md transition-shadow">

      <div className="flex items-center justify-between gap-2">

        <div
          className="w-11 h-11 rounded-xl
            flex items-center justify-center"
          style={{
            backgroundColor: `${color}18`,
            color,
          }}
        >
          <BookOpen size={22} />
        </div>

        <Badge variant="neutral">
          {subject.credits} Credits
        </Badge>

      </div>

      <p
        className="text-xs font-semibold mt-4"
        style={{ color }}
      >
        {subject.code}
      </p>

      <h3 className="text-base font-semibold mt-1">
        {subject.name}
      </h3>

      <div className="space-y-2 mt-3">

        <div className="flex items-center gap-2
          text-xs text-text-secondary">

          <User size={14} />
          {subject.faculty}

        </div>

        <div className="flex items-center gap-2
          text-xs text-text-secondary capitalize">

          <Layers size={14} />
          {subject.type}

        </div>

      </div>

      <div className="border-t border-border mt-4 pt-4">

        <div className="flex items-center
          justify-between mb-2">

          <span className="text-xs text-text-secondary">
            Attendance
          </span>

          <Badge variant={variant}>
            {attendance === null
              ? "N/A"
              : `${attendance.toFixed(1)}%`}
          </Badge>

        </div>

        <ProgressBar
          value={attendance ?? 0}
          variant={
            variant === "neutral"
              ? "primary"
              : variant
          }
        />

        <p className="text-xs text-text-muted mt-2">
          {subject.attendedClasses} of {subject.totalClasses}
          {" "}classes attended
        </p>

      </div>

      {actions && (
        <div className="border-t border-border mt-4 pt-4">
          {actions}
        </div>
      )}

    </Card>
  );
}

export default SubjectCard;
