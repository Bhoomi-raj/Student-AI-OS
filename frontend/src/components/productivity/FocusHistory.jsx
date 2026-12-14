
import {
  Timer,
  CircleCheck,
} from "lucide-react";

import Card from "../ui/Card";
import Badge from "../ui/Badge";
import EmptyState from "../ui/EmptyState";
import SectionHeader from "../ui/SectionHeader";

import {
  formatStudyDuration,
} from "../../utils/productivityUtils";

import {
  formatAttendanceDate,
} from "../../utils/attendanceUtils";

function FocusHistory({ sessions = [] }) {
  const focusSessions = sessions
    .filter(
      (session) =>
        session.source === "pomodoro"
    )
    .sort(
      (a, b) =>
        (b.completedAt || "").localeCompare(
          a.completedAt || ""
        )
    )
    .slice(0, 5);

  return (
    <Card>

      <SectionHeader
        title="Recent Focus Sessions"
        subtitle="Your completed Pomodoro sessions"
        icon={Timer}
        actionLabel="View All"
        actionPath="/productivity/sessions"
      />

      {focusSessions.length === 0 ? (

        <EmptyState
          icon={Timer}
          title="No focus sessions yet"
          description="Complete your first Pomodoro session to start building your history."
        />

      ) : (

        <div className="divide-y divide-border mt-4">

          {focusSessions.map((session) => (

            <div
              key={session.id}
              className="flex items-center gap-3 py-4"
            >

              <div className="w-10 h-10 rounded-lg bg-success-light text-success flex items-center justify-center shrink-0">

                <CircleCheck size={20} />

              </div>

              <div className="flex-1 min-w-0">

                <p className="font-medium text-sm">
                  {session.title}
                </p>

                <p className="text-xs text-text-secondary mt-1">
                  {formatAttendanceDate(session.date)}
                  {" · "}
                  {session.category}
                </p>

              </div>

              <Badge variant="success">

                {formatStudyDuration(
                  session.durationMinutes
                )}

              </Badge>

            </div>

          ))}

        </div>

      )}

    </Card>
  );
}

export default FocusHistory;
