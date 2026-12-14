
import { Pencil, Trash2 } from "lucide-react";

import Card from "../ui/Card";
import Badge from "../ui/Badge";

import {
  priorityVariants,
  taskStatuses,
} from "../../constants/taskOptions";

import {
  isTaskOverdue,
  getTaskDeadlineLabel,
} from "../../utils/taskUtils";

import {
  formatStudyDuration,
} from "../../utils/productivityUtils";

function TaskList({
  tasks = [],
  onEdit,
  onDelete,
  onStatusChange,
  saving = false,
}) {
  return (
    <Card className="overflow-x-auto">

      <table className="w-full min-w-[850px] text-sm">

        <thead className="bg-background text-text-secondary">

          <tr>

            {[
              "Task",
              "Category",
              "Priority",
              "Deadline",
              "Duration",
              "Status",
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

          {tasks.map((task) => (

            <tr
              key={task.id}
              className="border-b border-border last:border-0"
            >

              <td className="p-3">

                <div className="flex items-center gap-3">

                  <input
                    type="checkbox"
                    checked={task.status === "completed"}
                    disabled={saving}
                    aria-label={`Complete ${task.title}`}
                    onChange={(event) =>
                      onStatusChange(
                        task.id,
                        event.target.checked
                          ? "completed"
                          : "pending"
                      )
                    }
                    className="w-4 h-4 accent-primary shrink-0"
                  />

                  <div>

                    <p
                      className={`font-medium ${
                        task.status === "completed"
                          ? "line-through text-text-secondary"
                          : ""
                      }`}
                    >
                      {task.title}
                    </p>

                    <p className="text-xs text-text-secondary max-w-48 truncate mt-1">
                      {task.description}
                    </p>

                  </div>

                </div>

              </td>

              <td className="p-3 capitalize">
                {task.category}
              </td>

              <td className="p-3">

                <Badge
                  variant={priorityVariants[task.priority]}
                >
                  {task.priority}
                </Badge>

              </td>

              <td
                className={`p-3 text-xs ${
                  isTaskOverdue(task)
                    ? "text-danger"
                    : "text-text-secondary"
                }`}
              >
                {getTaskDeadlineLabel(task)}
              </td>

              <td className="p-3 whitespace-nowrap">
                {formatStudyDuration(
                  task.estimatedMinutes
                )}
              </td>

              <td className="p-3">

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
                  className="border border-border rounded-md p-2 text-xs bg-surface"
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

              </td>

              <td className="p-3">

                <div className="flex gap-2">

                  <button
                    type="button"
                    aria-label={`Edit ${task.title}`}
                    disabled={saving}
                    onClick={() => onEdit(task)}
                    className="p-2 hover:text-primary"
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    type="button"
                    aria-label={`Delete ${task.title}`}
                    disabled={saving}
                    onClick={() => onDelete(task)}
                    className="p-2 hover:text-danger"
                  >
                    <Trash2 size={16} />
                  </button>

                </div>

              </td>

            </tr>

          ))}

        </tbody>

      </table>

    </Card>
  );
}

export default TaskList;
