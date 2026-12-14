
import {
  BookOpen,
  Timer,
  Pencil,
  Trash2,
  Lock,
} from "lucide-react";

import Card from "../ui/Card";
import Badge from "../ui/Badge";
import EmptyState from "../ui/EmptyState";

import {
  formatStudyDuration,
} from "../../utils/productivityUtils";

import {
  formatAttendanceDate,
} from "../../utils/attendanceUtils";

function SessionHistory({
  sessions = [],
  tasks = [],
  onEdit,
  onDelete,
  saving = false,
}) {
  if (sessions.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={BookOpen}
          title="No study sessions found"
          description="Log a study session or change your filters."
        />
      </Card>
    );
  }

  return (
    <Card className="overflow-x-auto">

      <table className="w-full min-w-[850px] text-sm">

        <thead className="bg-background text-text-secondary">

          <tr>

            {[
              "Session",
              "Category",
              "Date",
              "Duration",
              "Source",
              "Actions",
            ].map((heading) => (
              <th
                key={heading}
                className="p-3 text-left"
              >
                {heading}
              </th>
            ))}

          </tr>

        </thead>

        <tbody>

          {sessions.map((session) => {
            const isPomodoro =
              session.source === "pomodoro";

            const Icon =
              isPomodoro ? Timer : BookOpen;

            const linkedTask = tasks.find(
              (task) =>
                task.id === session.taskId
            );

            return (
              <tr
                key={session.id}
                className="border-b border-border last:border-0"
              >

                <td className="p-3">

                  <div className="flex items-center gap-3">

                    <div className="w-10 h-10 rounded-lg bg-primary-light text-primary flex items-center justify-center shrink-0">
                      <Icon size={20} />
                    </div>

                    <div>

                      <p className="font-medium">
                        {session.title}
                      </p>

                      {linkedTask && (
                        <p className="text-xs text-text-secondary mt-1">
                          Task: {linkedTask.title}
                        </p>
                      )}

                      {session.taskId && !linkedTask && (
                        <p className="text-xs text-text-secondary mt-1">
                          Linked task deleted
                        </p>
                      )}

                      {session.notes && (
                        <p
                          title={session.notes}
                          className="text-xs text-text-secondary truncate max-w-48 mt-1"
                        >
                          {session.notes}
                        </p>
                      )}

                    </div>

                  </div>

                </td>

                <td className="p-3 capitalize">
                  {session.category}
                </td>

                <td className="p-3 whitespace-nowrap">
                  {formatAttendanceDate(session.date)}
                </td>

                <td className="p-3 font-medium text-primary whitespace-nowrap">

                  {formatStudyDuration(
                    session.durationMinutes
                  )}

                </td>

                <td className="p-3">

                  <Badge
                    variant={
                      isPomodoro
                        ? "success"
                        : "neutral"
                    }
                  >
                    {isPomodoro
                      ? "Pomodoro"
                      : "Manual"}
                  </Badge>

                </td>

                <td className="p-3">

                  {isPomodoro ? (

                    <span
                      title="Timer-generated session"
                      className="flex items-center gap-1 text-xs text-text-muted"
                    >
                      <Lock size={14} />
                      Read only
                    </span>

                  ) : (

                    <div className="flex gap-2">

                      <button
                        type="button"
                        aria-label={`Edit ${session.title}`}
                        disabled={saving}
                        onClick={() => onEdit(session)}
                        className="p-2 hover:text-primary"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        aria-label={`Delete ${session.title}`}
                        disabled={saving}
                        onClick={() => onDelete(session)}
                        className="p-2 hover:text-danger"
                      >
                        <Trash2 size={16} />
                      </button>

                    </div>

                  )}

                </td>

              </tr>
            );
          })}

        </tbody>

      </table>

    </Card>
  );
}

export default SessionHistory;
