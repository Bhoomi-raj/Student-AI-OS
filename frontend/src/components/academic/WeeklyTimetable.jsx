
import { CalendarDays, Plus } from "lucide-react";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";
import TimetableClassCard from "./TimetableClassCard";

import {
  weekDays,
} from "../../constants/timetableOptions";

import {
  sortClasses,
  getTodayDay,
} from "../../utils/timetableUtils";

function WeeklyTimetable({
  entries = [],
  subjects = [],
  onAdd,
  onEdit,
  onDelete,
  saving = false,
}) {
  const today = getTodayDay();

  return (
    <Card className="min-w-0">

      <SectionHeader
        title="Weekly Timetable"
        subtitle="Your recurring class schedule"
        icon={CalendarDays}
      />

      <div className="overflow-x-auto pb-3">

        <div className="grid grid-cols-7
          gap-3 min-w-[1400px]">

          {weekDays.map((day) => {
            const dailyClasses = sortClasses(
              entries.filter(
                (entry) => entry.day === day.value
              )
            );

            return (
              <section
                key={day.value}
                className="min-w-0"
              >

                <div
                  className={`flex items-center
                    justify-between rounded-lg
                    px-3 py-3 mb-3
                    ${
                      today === day.value
                        ? "bg-primary text-white"
                        : "bg-background text-text-primary"
                    }`}
                >

                  <div>

                    <p className="font-semibold text-sm">
                      {day.label}
                    </p>

                    <p className="text-xs opacity-80">
                      {dailyClasses.length} classes
                    </p>

                  </div>

                  <button
                    type="button"
                    aria-label={`Add class on ${day.label}`}
                    disabled={saving || subjects.length === 0}
                    onClick={() => onAdd(day.value)}
                    className="p-1 rounded-md
                      hover:bg-black/10"
                  >
                    <Plus size={18} />
                  </button>

                </div>

                <div className="space-y-3">

                  {dailyClasses.length === 0 ? (

                    <div className="border border-dashed
                      border-border rounded-lg
                      p-5 text-center">

                      <p className="text-xs text-text-muted">
                        No classes
                      </p>

                    </div>

                  ) : dailyClasses.map((entry) => (

                    <TimetableClassCard
                      key={entry.id}
                      entry={entry}
                      subject={subjects.find(
                        (subject) =>
                          subject.id === entry.subjectId
                      )}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      saving={saving}
                    />

                  ))}

                </div>

              </section>
            );
          })}

        </div>

      </div>

    </Card>
  );
}

export default WeeklyTimetable;
