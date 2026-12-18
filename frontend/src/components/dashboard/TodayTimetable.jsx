
import {
  CalendarDays,
  MapPin,
  User,
  CalendarX,
} from "lucide-react";

import Card from "../ui/Card";
import Badge from "../ui/Badge";
import SectionHeader from "../ui/SectionHeader";

import { formatTime } from "../../utils/dateUtils";

function TodayTimetable({ timetable = [] }) {
  const sortedTimetable = [...timetable].sort(
    (a, b) => a.startTime.localeCompare(b.startTime)
  );

  const nextClassId = sortedTimetable.find(
    (item) => item.status === "upcoming"
  )?.id;

  return (
    <Card className="h-full">

      <SectionHeader
        title="Today's Timetable"
        subtitle={`${timetable.length} scheduled classes`}
        icon={CalendarDays}
        actionLabel="View all"
        actionPath="/academics"
      />

      {sortedTimetable.length === 0 ? (
        <div className="flex flex-col items-center
          justify-center py-12 gap-3">

          <CalendarX
            size={36}
            className="text-text-muted"
          />

          <p className="text-sm text-text-secondary">
            No classes scheduled for today.
          </p>

        </div>
      ) : (
        <div className="space-y-3">

          {sortedTimetable.map((item) => {
            const isCompleted =
  item.status === "ended";

            const isNext =
              item.id === nextClassId;

            return (
              <div
                key={item.id}
                className={`flex gap-3 p-3 rounded-xl
                  border transition-colors
                  ${
                    isNext
                      ? "bg-blue-50 border-blue-200"
                      : "bg-surface border-border hover:bg-background"
                  }`}
              >

                {/* Class Timing */}

                <div className="w-20 shrink-0">

                  <p className="text-xs font-semibold text-text-primary">
                    {formatTime(item.startTime)}
                  </p>

                  <p className="text-xs text-text-secondary mt-1">
                    {formatTime(item.endTime)}
                  </p>

                </div>

                {/* Status Indicator */}

                <div
                  className={`w-1 rounded-full shrink-0
                    ${
                      isCompleted
                        ? "bg-success"
                        : isNext
                        ? "bg-primary"
                        : "bg-slate-300"
                    }`}
                />

                {/* Subject Information */}

                <div className="flex-1 min-w-0">

                  <div className="flex flex-wrap
                    items-center justify-between gap-2">

                    <h3 className="text-sm font-semibold text-text-primary">
                      {item.subject}
                    </h3>

                    {isCompleted ? (
                      <Badge variant="neutral">
  Ended
</Badge>
                   ) : item.status === "ongoing" ? (
  <Badge variant="primary">
    In progress
  </Badge>
) : isNext ? (
                      <Badge variant="primary">
                        Next class
                      </Badge>
                    ) : (
                      <Badge
                        variant={
                          item.type === "lab"
                            ? "info"
                            : "neutral"
                        }
                      >
                        {item.type === "lab"
                          ? "Lab"
                          : "Lecture"}
                      </Badge>
                    )}

                  </div>

                  <div className="flex flex-wrap
                    items-center gap-x-4 gap-y-2 mt-2">

                    <span className="flex items-center
                      gap-1.5 text-xs text-text-secondary">

                      <User size={13} />
                      {item.faculty}

                    </span>

                    <span className="flex items-center
                      gap-1.5 text-xs text-text-secondary">

                      <MapPin size={13} />
                      {item.room}

                    </span>

                  </div>

                </div>

              </div>
            );
          })}

        </div>
      )}

    </Card>
  );
}

export default TodayTimetable;
