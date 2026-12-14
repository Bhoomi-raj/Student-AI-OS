
import { useState } from "react";

import {
  Bell,
  Clock,
  Pencil,
  Trash2,
  AlarmClock,
} from "lucide-react";

import Card from "../ui/Card";
import Badge from "../ui/Badge";
import Button from "../ui/Button";

import {
  reminderCategories,
  reminderPriorityVariants,
  snoozeOptions,
} from "../../constants/reminderOptions";

import {
  getReminderStatus,
  formatReminderDateTime,
  getReminderTimeLabel,
} from "../../utils/reminderUtils";

function ReminderCard({
  reminder,
  now,
  onEdit,
  onDelete,
  onStatusChange,
  onSnooze,
  saving = false,
}) {
  const [showSnooze, setShowSnooze] =
    useState(false);

  const status = getReminderStatus(reminder, now);
  const completed = status === "completed";

  const category = reminderCategories.find(
    (item) => item.value === reminder.category
  )?.label || reminder.category;

  const statusVariant = {
    today: "primary",
    upcoming: "neutral",
    overdue: "danger",
    completed: "success",
  }[status];

  return (
    <Card className="space-y-4">

      <div className="flex items-start gap-3">

        <input
          type="checkbox"
          checked={completed}
          disabled={saving}
          aria-label={`Complete ${reminder.title}`}
          onChange={(event) =>
            onStatusChange(
              reminder.id,
              event.target.checked
                ? "completed"
                : "pending"
            )
          }
          className="mt-1 w-4 h-4 accent-primary cursor-pointer"
        />

        <div className="bg-primary-light text-primary rounded-lg p-3">
          <Bell size={20} />
        </div>

        <div className="flex-1 min-w-0">

          <h3 className={`font-semibold break-words ${
            completed
              ? "line-through text-text-muted"
              : ""
          }`}>
            {reminder.title}
          </h3>

          <p className="text-sm text-text-secondary mt-1 break-words">
            {reminder.description || "No description"}
          </p>

          <div className="flex flex-wrap gap-2 mt-3">

            <Badge variant="neutral">
              {category}
            </Badge>

            <Badge
              variant={
                reminderPriorityVariants[
                  reminder.priority
                ] || "neutral"
              }
              className="capitalize"
            >
              {reminder.priority}
            </Badge>

            <Badge
              variant={statusVariant}
              className="capitalize"
            >
              {status}
            </Badge>

          </div>

        </div>

        <div className="flex items-center gap-1">

          <button
            type="button"
            disabled={saving}
            aria-label={`Edit ${reminder.title}`}
            onClick={() => onEdit(reminder)}
            className="p-2 text-text-secondary hover:text-primary"
          >
            <Pencil size={16} />
          </button>

          <button
            type="button"
            disabled={saving}
            aria-label={`Delete ${reminder.title}`}
            onClick={() => onDelete(reminder)}
            className="p-2 text-text-secondary hover:text-danger"
          >
            <Trash2 size={16} />
          </button>

        </div>

      </div>

      <div className="border-t border-border pt-3 flex flex-wrap items-center justify-between gap-3">

        <div>

          <div className="flex items-center gap-2 text-sm text-text-secondary">

            <Clock size={15} />

            {formatReminderDateTime(reminder)}

          </div>

          <p className={`text-xs mt-1 ${
            status === "overdue"
              ? "text-danger"
              : "text-text-muted"
          }`}>
            {getReminderTimeLabel(reminder, now)}
          </p>

        </div>

        {!completed && (

          <Button
            variant="outline"
            size="sm"
            icon={AlarmClock}
            disabled={saving}
            onClick={() =>
              setShowSnooze((previous) => !previous)
            }
          >
            Snooze
          </Button>

        )}

      </div>

      {showSnooze && !completed && (

        <div className="bg-background rounded-lg p-3">

          <p className="text-sm font-medium mb-3">
            Snooze reminder for
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">

            {snoozeOptions.map((option) => (

              <Button
                key={option.value}
                variant="outline"
                size="sm"
                disabled={saving}
                className="justify-center"
                onClick={async () => {
                  const success = await onSnooze(
                    reminder.id,
                    option.value
                  );

                  if (success) {
                    setShowSnooze(false);
                  }
                }}
              >
                {option.label}
              </Button>

            ))}

          </div>

        </div>

      )}

    </Card>
  );
}

export default ReminderCard;
