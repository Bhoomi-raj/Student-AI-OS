
import {
  BookOpen,
  CircleCheck,
  CircleX,
  Target,
} from "lucide-react";

import Card from "../ui/Card";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import ProgressBar from "../ui/ProgressBar";

import {
  calculateAttendance,
  calculateClassesNeeded,
  calculateClassesCanMiss,
  getAttendanceVariant,
} from "../../utils/academicUtils";

function AttendanceSubjectCard({
  subject,
  attendanceTarget = 75,
  onMarkAttendance,
  saving = false,
}) {
  const percentage = calculateAttendance(
    subject.attendedClasses,
    subject.totalClasses
  );

  const variant = getAttendanceVariant(
    percentage,
    attendanceTarget
  );

  const needed = calculateClassesNeeded(
    subject.attendedClasses,
    subject.totalClasses,
    attendanceTarget
  );

  const canMiss = calculateClassesCanMiss(
    subject.attendedClasses,
    subject.totalClasses,
    attendanceTarget
  );

  return (
    <Card>

      <div className="flex items-start gap-3">

        <div
          className="w-11 h-11 rounded-xl
            flex items-center justify-center shrink-0"
          style={{
            color: subject.color,
            backgroundColor: `${subject.color}18`,
          }}
        >
          <BookOpen size={22} />
        </div>

        <div className="flex-1 min-w-0">

          <h3 className="font-semibold text-sm">
            {subject.name}
          </h3>

          <p className="text-xs text-text-secondary mt-1">
            {subject.code}
          </p>

        </div>

        <Badge variant={variant}>
          {percentage === null
            ? "N/A"
            : `${percentage.toFixed(1)}%`}
        </Badge>

      </div>

      <div className="grid grid-cols-3 gap-3
        text-center my-5">

        <div className="bg-background rounded-lg p-3">
          <p className="text-xs text-text-secondary">
            Total
          </p>
          <p className="font-bold text-xl mt-1">
            {subject.totalClasses}
          </p>
        </div>

        <div className="bg-success-light rounded-lg p-3">
          <p className="text-xs text-success">
            Present
          </p>
          <p className="font-bold text-xl text-success mt-1">
            {subject.attendedClasses}
          </p>
        </div>

        <div className="bg-danger-light rounded-lg p-3">
          <p className="text-xs text-danger">
            Absent
          </p>
          <p className="font-bold text-xl text-danger mt-1">
            {subject.totalClasses -
              subject.attendedClasses}
          </p>
        </div>

      </div>

      <ProgressBar
        value={percentage ?? 0}
        variant={
          variant === "neutral"
            ? "primary"
            : variant
        }
      />

      <div className="flex items-center gap-2
        text-xs text-text-secondary mt-3">

        <Target size={15} className="shrink-0" />

        {percentage === null
          ? "No attendance recorded yet"
          : percentage < attendanceTarget
          ? `Attend ${needed} consecutive classes to reach your target`
          : `You can miss ${canMiss} consecutive classes and maintain your target`}

      </div>

      <div className="grid grid-cols-2 gap-3
        border-t border-border pt-4 mt-4">

        <Button
          variant="outline"
          icon={CircleCheck}
          className="text-success"
          disabled={saving}
          onClick={() =>
            onMarkAttendance(subject.id, "present")
          }
        >
          Present
        </Button>

        <Button
          variant="outline"
          icon={CircleX}
          className="text-danger"
          disabled={saving}
          onClick={() =>
            onMarkAttendance(subject.id, "absent")
          }
        >
          Absent
        </Button>

      </div>

    </Card>
  );
}

export default AttendanceSubjectCard;
