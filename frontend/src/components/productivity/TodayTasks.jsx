
import { useState } from "react";
import { ListTodo } from "lucide-react";

import Card from "../ui/Card";
import Badge from "../ui/Badge";
import SectionHeader from "../ui/SectionHeader";
import EmptyState from "../ui/EmptyState";

import {
  getTodayTasks,
} from "../../utils/productivityUtils";

const priorityVariants = {
  high: "danger",
  medium: "warning",
  low: "neutral",
};

const priorityOrder = {
  high: 0,
  medium: 1,
  low: 2,
};

function TodayTasks({
  tasks = [],
  onStatusChange,
  saving = false,
}) {
  const [error, setError] = useState("");

  const todayTasks = getTodayTasks(tasks).sort(
    (a, b) =>
      priorityOrder[a.priority] -
      priorityOrder[b.priority]
  );

  async function completeTask(taskId) {
    try {
      setError("");

      await onStatusChange(taskId, "completed");
    } catch (error) {
      setError(error.message);
    }
  }

  return (
    <Card>

      <SectionHeader
        title="Today's Tasks"
        subtitle="Focus on what matters today"
        icon={ListTodo}
        actionLabel="View All"
        actionPath="/productivity/tasks"
      />

      {error && (
        <p role="alert" className="text-sm text-danger mt-3">
          {error}
        </p>
      )}

      {todayTasks.length === 0 ? (

        <EmptyState
          icon={ListTodo}
          title="No pending tasks today"
          description="You're all caught up with today's tasks."
        />

      ) : (

        <div className="divide-y divide-border mt-4">

          {todayTasks.map((task) => (

            <div
              key={task.id}
              className="flex items-center gap-3 py-4"
            >

              <input
                type="checkbox"
                checked={false}
                disabled={saving}
                aria-label={`Complete ${task.title}`}
                onChange={() => completeTask(task.id)}
                className="w-4 h-4 accent-primary"
              />

              <div className="flex-1 min-w-0">

                <p className="text-sm font-medium">
                  {task.title}
                </p>

                <p className="text-xs text-text-secondary capitalize mt-1">
                  {task.category}
                </p>

              </div>

              <Badge variant={priorityVariants[task.priority]}>
                {task.priority}
              </Badge>

            </div>

          ))}

        </div>

      )}

    </Card>
  );
}

export default TodayTasks;
