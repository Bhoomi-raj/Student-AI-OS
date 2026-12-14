
import {
  TriangleAlert,
  ArrowRight,
} from "lucide-react";

import { Link } from "react-router-dom";

import {
  calculateAttendance,
  calculateClassesNeeded,
} from "../../utils/academicUtils";

function AttendanceAlert({
  subjects = [],
  attendanceTarget = 75,
}) {
  const riskySubjects = subjects.filter((subject) => {
    const percentage = calculateAttendance(
      subject.attendedClasses,
      subject.totalClasses
    );

    return (
      percentage !== null &&
      percentage < attendanceTarget
    );
  });

  if (riskySubjects.length === 0) {
    return null;
  }

  return (
    <div className="bg-amber-50 border border-amber-200
      rounded-xl p-4">

      <div className="flex items-start gap-3">

        <div className="w-10 h-10 rounded-lg
          bg-warning-light flex items-center
          justify-center shrink-0">

          <TriangleAlert
            size={22}
            className="text-warning"
          />

        </div>

        <div className="flex-1">

          <h3 className="text-sm font-semibold text-amber-900">
            Attendance requires attention
          </h3>

          <p className="text-xs text-amber-800 mt-1">
            {riskySubjects.length} subject(s) below your
            {" "}{attendanceTarget}% attendance target.
          </p>

          <div className="space-y-2 mt-3">

            {riskySubjects.map((subject) => {
              const percentage = calculateAttendance(
                subject.attendedClasses,
                subject.totalClasses
              );

              const needed = calculateClassesNeeded(
                subject.attendedClasses,
                subject.totalClasses,
                attendanceTarget
              );

              return (
                <div
                  key={subject.id}
                  className="text-xs text-amber-900"
                >

                  <span className="font-semibold">
                    {subject.name}:
                  </span>

                  {" "}{percentage.toFixed(1)}%.

                  {needed !== null &&
                    ` Attend the next ${needed} consecutive classes to reach your target.`}

                </div>
              );
            })}

          </div>

          <Link
            to="/academics/attendance"
            className="inline-flex items-center gap-1
              text-xs font-semibold text-amber-800
              hover:underline mt-3"
          >
            View attendance details
            <ArrowRight size={14} />
          </Link>

        </div>

      </div>

    </div>
  );
}

export default AttendanceAlert;
