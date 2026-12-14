
import {
  ListTodo,
  CalendarDays,
  CircleCheckBig,
} from "lucide-react";

import Card from "../ui/Card";
import Badge from "../ui/Badge";
import ProgressBar from "../ui/ProgressBar";
import SectionHeader from "../ui/SectionHeader";

const priorityVariants = {
  high: "danger",
  medium: "warning",
  low: "success",
};

const priorityOrder = {
  high: 0,
  medium: 1,
  low: 2,
};

function PendingTasks({
  tasks = [],
  onToggleTask,
}) {
  const completedCount = tasks.filter(
    (task) => task.completed
  ).length;

  const pendingCount =
    tasks.length - completedCount;

  const sortedTasks = [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) {
      return Number(a.completed) - Number(b.completed);
    }

    return (
      (priorityOrder[a.priority] ?? 3) -
      (priorityOrder[b.priority] ?? 3)
    );
  });

  return (
    <Card className="h-full">

      <SectionHeader
        title="Pending Tasks"
        subtitle={`${pendingCount} tasks remaining`}
        icon={ListTodo}
        actionLabel="View all"
        actionPath="/productivity"
      />

      {/* Completion Progress */}

      <div className="bg-background rounded-xl p-3 mb-4">

        <div className="flex items-center justify-between mb-2">

          <p className="text-xs font-medium text-text-secondary">
            Task completion
          </p>

          <p className="text-xs font-semibold text-primary">
            {completedCount}/{tasks.length} completed
          </p>

        </div>

        <ProgressBar
          value={completedCount}
          max={tasks.length}
          variant="success"
        />

      </div>

      {/* Empty State */}

      {tasks.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 gap-3">

          <CircleCheckBig
            size={36}
            className="text-success"
          />

          <p className="text-sm text-text-secondary">
            No tasks available.
          </p>

        </div>
      )}

      {/* Task List */}

      <div className="space-y-3">

        {sortedTasks.map((task) => (
          <div
            key={task.id}
            className={`flex items-start gap-3 p-3
              border rounded-xl transition-colors
              ${
                task.completed
                  ? "bg-background border-border"
                  : "bg-surface border-border hover:border-blue-200"
              }`}
          >

            <input
              type="checkbox"
              checked={task.completed}
              onChange={() => onToggleTask(task.id)}
              aria-label={`Mark ${task.title} as ${
                task.completed
                  ? "incomplete"
                  : "complete"
              }`}
              className="w-4 h-4 mt-1 shrink-0
                accent-primary cursor-pointer"
            />

            <div className="flex-1 min-w-0">

              <p
                className={`text-sm font-medium
                  ${
                    task.completed
                      ? "line-through text-text-muted"
                      : "text-text-primary"
                  }`}
              >
                {task.title}
              </p>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mt-2">

                <span className="text-xs text-text-secondary">
                  {task.category}
                </span>

                <span className="flex items-center gap-1 text-xs text-text-secondary">

                  <CalendarDays size={12} />
                  {task.due}

                </span>

                <Badge
                  variant={
                    task.completed
                      ? "success"
                      : priorityVariants[task.priority]
                  }
                >
                  {task.completed
                    ? "Completed"
                    : task.priority.charAt(0).toUpperCase() +
                      task.priority.slice(1)}
                </Badge>

              </div>

            </div>

          </div>
        ))}

      </div>

      {/* All Tasks Completed */}

      {tasks.length > 0 && pendingCount === 0 && (
        <div className="mt-4 flex items-center gap-3
          bg-success-light text-emerald-800
          rounded-lg p-3">

          <CircleCheckBig size={20} />

          <p className="text-sm font-medium">
            Great work! All tasks completed.
          </p>

        </div>
      )}

    </Card>
  );
}

export default PendingTasks;
