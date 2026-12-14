
import { useState, useEffect } from "react";

import {
  CalendarDays,
  CalendarX,
} from "lucide-react";

import Card from "../ui/Card";
import EmptyState from "../ui/EmptyState";
import SectionHeader from "../ui/SectionHeader";
import TimetableClassCard from "./TimetableClassCard";

import {
  weekDays,
} from "../../constants/timetableOptions";

import {
  getTodayDay,
  sortClasses,
  getClassStatus,
  getAttendanceSession,
} from "../../utils/timetableUtils";

import {
  getLocalDate,
} from "../../utils/attendanceUtils";

function DailySchedule({
  entries = [],
  subjects = [],
  attendanceRecords = [],
  onEdit,
  onDelete,
  onMarkAttendance,
  saving = false,
}) {
  const [now, setNow] = useState(() => new Date());

  const [selectedDay, setSelectedDay] =
    useState(getTodayDay);

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 30000);

    return () => clearInterval(timer);
  }, []);

  const today = getTodayDay(now);

  const dailyClasses = sortClasses(
    entries.filter(
      (entry) => entry.day === selectedDay
    )
  );

  return (
    <Card>

      <SectionHeader
        title="Daily Schedule"
        subtitle={
          selectedDay === today
            ? "Today's classes"
            : "Scheduled classes"
        }
        icon={CalendarDays}
      />

      <div className="flex gap-2 overflow-x-auto mb-5">

        {weekDays.map((day) => (

          <button
            key={day.value}
            type="button"
            aria-pressed={selectedDay === day.value}
            onClick={() => setSelectedDay(day.value)}
            className={`flex-1 min-w-12
              px-3 py-2 rounded-lg
              text-sm font-medium
              ${
                selectedDay === day.value
                  ? "bg-primary text-white"
                  : "bg-background text-text-secondary"
              }`}
          >
            {day.short}
          </button>

        ))}

      </div>

      {dailyClasses.length === 0 ? (

        <EmptyState
          icon={CalendarX}
          title="No classes scheduled"
          description="You have no classes on this day."
        />

      ) : (

        <div className="grid grid-cols-1
          md:grid-cols-2 2xl:grid-cols-3 gap-4">

          {dailyClasses.map((entry) => {
            const status = getClassStatus(entry, now);

            const session = getAttendanceSession(
              entry,
              entries
            );

            const attendanceRecord =
              selectedDay === today
                ? attendanceRecords.find(
                    (record) =>
                      record.subjectId === entry.subjectId &&
                      record.date === getLocalDate(now) &&
                      record.session === session
                  )
                : undefined;

            const canMarkAttendance =
              selectedDay === today &&
              ["ongoing", "completed"].includes(status);

            return (
              <TimetableClassCard
                key={entry.id}
                entry={entry}
                subject={subjects.find(
                  (subject) =>
                    subject.id === entry.subjectId
                )}
                status={status}
                attendanceRecord={attendanceRecord}
                onEdit={onEdit}
                onDelete={onDelete}
                onMarkAttendance={
                  canMarkAttendance
                    ? onMarkAttendance
                    : undefined
                }
                saving={saving}
              />
            );
          })}

        </div>

      )}

    </Card>
  );
}

export default DailySchedule;
