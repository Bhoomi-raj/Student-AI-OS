
import { useState } from "react";

import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";

import {
  getLocalDate,
} from "../../utils/attendanceUtils";

function ExamCalendar({
  exams = [],
  subjects = [],
  onSelectExam,
}) {
  const [month, setMonth] = useState(
    () => new Date()
  );

  const year = month.getFullYear();
  const monthIndex = month.getMonth();

  const firstDay = new Date(
    year,
    monthIndex,
    1
  );

  const offset = (firstDay.getDay() + 6) % 7;

  const totalDays = new Date(
    year,
    monthIndex + 1,
    0
  ).getDate();

  const cellCount =
    Math.ceil((offset + totalDays) / 7) * 7;

  const cells = Array.from(
    { length: cellCount },
    (_, index) => index - offset + 1
  );

  function changeMonth(amount) {
    setMonth(
      new Date(year, monthIndex + amount, 1)
    );
  }

  return (
    <Card>

      <SectionHeader
        title="Exam Calendar"
        subtitle="Monthly examination schedule"
        icon={CalendarDays}
      />

      <div className="flex items-center justify-between mb-5">

        <button
          type="button"
          aria-label="Previous month"
          onClick={() => changeMonth(-1)}
          className="p-2 hover:bg-background rounded-lg"
        >
          <ChevronLeft size={20} />
        </button>

        <h3 className="font-semibold">
          {month.toLocaleDateString("en-IN", {
            month: "long",
            year: "numeric",
          })}
        </h3>

        <button
          type="button"
          aria-label="Next month"
          onClick={() => changeMonth(1)}
          className="p-2 hover:bg-background rounded-lg"
        >
          <ChevronRight size={20} />
        </button>

      </div>

      <div className="overflow-x-auto">

        <div className="grid grid-cols-7 gap-1 min-w-[490px]">

          {[
            "Mon", "Tue", "Wed", "Thu",
            "Fri", "Sat", "Sun",
          ].map((day) => (

            <div
              key={day}
              className="text-center text-xs text-text-secondary py-2"
            >
              {day}
            </div>

          ))}

          {cells.map((day, index) => {
            const validDay =
              day >= 1 && day <= totalDays;

            const date = validDay
              ? getLocalDate(
                  new Date(year, monthIndex, day)
                )
              : null;

            const dailyExams = exams.filter(
              (exam) =>
                exam.date === date &&
                exam.status !== "cancelled"
            );

            return (
              <div
                key={index}
                className={`min-h-20 border border-border rounded-lg p-2 ${
                  date === getLocalDate()
                    ? "bg-primary-light"
                    : validDay
                    ? "bg-surface"
                    : "bg-background"
                }`}
              >

                {validDay && (

                  <>

                    <p className="text-xs font-medium">
                      {day}
                    </p>

                    {dailyExams.map((exam) => {
                      const subject = subjects.find(
                        (item) =>
                          item.id === exam.subjectId
                      );

                      return (
                        <button
                          key={exam.id}
                          type="button"
                          title={subject?.name || exam.type}
                          onClick={() => onSelectExam(exam)}
                          className="block w-full text-left truncate text-xs rounded p-1 mt-1"
                          style={{
                            color:
                              subject?.color || "#2563EB",
                            backgroundColor:
                              `${subject?.color || "#2563EB"}18`,
                          }}
                        >
                          {subject?.code || exam.type}
                        </button>
                      );
                    })}

                  </>

                )}

              </div>
            );
          })}

        </div>

      </div>

    </Card>
  );
}

export default ExamCalendar;
