
import { useState } from "react";
import { Calculator } from "lucide-react";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";
import Select from "../ui/Select";
import Input from "../ui/Input";
import ProgressBar from "../ui/ProgressBar";

import {
  calculateAttendance,
  calculateClassesNeeded,
  calculateClassesCanMiss,
} from "../../utils/academicUtils";

function AttendanceCalculator({
  subjects = [],
  attendanceTarget = 75,
}) {
  const [subjectId, setSubjectId] = useState(
    subjects[0]?.id ?? ""
  );

  const [target, setTarget] =
    useState(attendanceTarget);

  const [futurePresent, setFuturePresent] =
    useState(0);

  const [futureAbsent, setFutureAbsent] =
    useState(0);

  const subject = subjects.find(
    (item) => item.id === Number(subjectId)
  );

  const validTarget =
    target !== "" &&
    Number(target) >= 1 &&
    Number(target) <= 99;

  const validCounts = [
    futurePresent,
    futureAbsent,
  ].every(
    (value) =>
      value !== "" &&
      Number.isInteger(Number(value)) &&
      Number(value) >= 0
  );

  const current = subject
    ? calculateAttendance(
        subject.attendedClasses,
        subject.totalClasses
      )
    : null;

  const predicted = subject && validCounts
    ? calculateAttendance(
        subject.attendedClasses +
          Number(futurePresent),

        subject.totalClasses +
          Number(futurePresent) +
          Number(futureAbsent)
      )
    : null;

  const needed = subject && validTarget
    ? calculateClassesNeeded(
        subject.attendedClasses,
        subject.totalClasses,
        Number(target)
      )
    : null;

  const canMiss = subject && validTarget
    ? calculateClassesCanMiss(
        subject.attendedClasses,
        subject.totalClasses,
        Number(target)
      )
    : null;

  return (
    <Card>

      <SectionHeader
        title="Attendance Calculator"
        subtitle="Plan your future classes"
        icon={Calculator}
      />

      <div className="space-y-4">

        <Select
          label="Select Subject"
          value={subjectId}
          options={subjects.map((item) => ({
            label: item.name,
            value: item.id,
          }))}
          onChange={(event) =>
            setSubjectId(event.target.value)
          }
        />

        <Input
          label="Target Attendance (%)"
          type="number"
          min="1"
          max="99"
          value={target}
          onChange={(event) =>
            setTarget(event.target.value)
          }
          error={
            !validTarget
              ? "Enter a target between 1 and 99"
              : undefined
          }
        />

        <div className="grid grid-cols-2 gap-3">

          <Input
            label="Future Present"
            type="number"
            min="0"
            value={futurePresent}
            onChange={(event) =>
              setFuturePresent(event.target.value)
            }
          />

          <Input
            label="Future Absent"
            type="number"
            min="0"
            value={futureAbsent}
            onChange={(event) =>
              setFutureAbsent(event.target.value)
            }
          />

        </div>

        {!validCounts && (
          <p className="text-xs text-danger">
            Future class counts must be non-negative integers.
          </p>
        )}

        {subject && validTarget && validCounts && (
          <div className="bg-background rounded-xl
            p-4 space-y-4">

            <div className="grid grid-cols-2 gap-3">

              <div>
                <p className="text-xs text-text-secondary">
                  Current Attendance
                </p>
                <p className="text-2xl font-bold mt-1">
                  {current === null
                    ? "N/A"
                    : `${current.toFixed(1)}%`}
                </p>
              </div>

              <div>
                <p className="text-xs text-text-secondary">
                  Predicted Attendance
                </p>
                <p
                  className={`text-2xl font-bold mt-1
                    ${
                      predicted === null
                        ? "text-text-secondary"
                        : predicted >= Number(target)
                        ? "text-success"
                        : "text-danger"
                    }`}
                >
                  {predicted === null
                    ? "N/A"
                    : `${predicted.toFixed(1)}%`}
                </p>
              </div>

            </div>

            <ProgressBar
              value={predicted ?? 0}
              variant={
                predicted === null
                  ? "primary"
                  : predicted >= Number(target)
                  ? "success"
                  : "danger"
              }
            />

            <div className="grid grid-cols-2
              gap-3 border-t border-border pt-4">

              <div>
                <p className="text-xs text-text-secondary">
                  Classes Needed Now
                </p>
                <p className="text-xl font-bold text-primary">
                  {current === null ? "N/A" : needed}
                </p>
              </div>

              <div>
                <p className="text-xs text-text-secondary">
                  Safe Absences Now
                </p>
                <p className="text-xl font-bold text-success">
                  {current === null ? "N/A" : canMiss}
                </p>
              </div>

            </div>

          </div>
        )}

      </div>

    </Card>
  );
}

export default AttendanceCalculator;
