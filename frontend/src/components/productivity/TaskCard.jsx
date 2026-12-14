
import {
  CalendarDays,
  Clock,
  Pencil,
  Trash2,
  CircleCheck,
} from "lucide-react";

import Card from "../ui/Card";
import Badge from "../ui/Badge";

import {
  taskStatuses,
  priorityVariants,
} from "../../constants/taskOptions";

import {
  isTaskOverdue,
  isTaskCompleted,
  getTaskDeadlineLabel,
} from "../../utils/taskUtils";

import {
  formatStudyDuration,
} from "../../utils/productivityUtils";

function TaskCard({
  task,
  onEdit,
  onDelete,
  onStatusChange,
  saving = false,
}) {
  const overdue = isTaskOverdue(task);
  const completed = isTaskCompleted(task);

  return (
    <Card className="space-y-3">

      <div className="flex items-center justify-between gap-2">

        <Badge
          variant={priorityVariants[task.priority]}
        >
          {task.priority} priority
        </Badge>

        {completed && (
          <CircleCheck
            size={19}
            className="text-success"
          />
        )}

        {overdue && (
          <Badge variant="danger">
            Overdue
          </Badge>
        )}

      </div>

      <div>

        <h3
          className={`font-semibold text-sm wrap-break-word ${
            completed
              ? "line-through text-text-secondary"
              : ""
          }`}
        >
          {task.title}
        </h3>

        {task.description && (
          <p className="text-xs text-text-secondary mt-2 line-clamp-3">
            {task.description}
          </p>
        )}

      </div>

      <Badge variant="neutral">
        {task.category}
      </Badge>

      <div className="space-y-2">

        <div
          className={`flex items-center gap-2 text-xs ${
            overdue
              ? "text-danger"
              : "text-text-secondary"
          }`}
        >
          <CalendarDays size={15} />
          {getTaskDeadlineLabel(task)}
        </div>

        <div className="flex items-center gap-2 text-xs text-text-secondary">

          <Clock size={15} />

          {formatStudyDuration(
            task.estimatedMinutes
          )}

        </div>

      </div>

      <div className="flex items-center gap-2 border-t border-border pt-3">

        <select
          aria-label={`Status for ${task.title}`}
          value={task.status}
          disabled={saving}
          onChange={(event) =>
            onStatusChange(
              task.id,
              event.target.value
            )
          }
          className="flex-1 min-w-0 border border-border rounded-md p-2 text-xs bg-surface"
        >

          {taskStatuses.map((status) => (
            <option
              key={status.value}
              value={status.value}
            >
              {status.label}
            </option>
          ))}

        </select>

        <button
          type="button"
          title="Edit task"
          aria-label={`Edit ${task.title}`}
          disabled={saving}
          onClick={() => onEdit(task)}
          className="p-2 text-text-secondary hover:text-primary rounded-md"
        >
          <Pencil size={16} />
        </button>

        <button
          type="button"
          title="Delete task"
          aria-label={`Delete ${task.title}`}
          disabled={saving}
          onClick={() => onDelete(task)}
          className="p-2 text-text-secondary hover:text-danger rounded-md"
        >
          <Trash2 size={16} />
        </button>

      </div>

    </Card>
  );
}

export default TaskCard;
