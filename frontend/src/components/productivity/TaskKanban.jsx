
import {
  Plus,
  Clock,
  Activity,
  CircleCheck,
} from "lucide-react";

import TaskCard from "./TaskCard";

const columns = [
  {
    title: "Pending",
    status: "pending",
    icon: Clock,
    color: "text-warning",
  },
  {
    title: "In Progress",
    status: "in_progress",
    icon: Activity,
    color: "text-primary",
  },
  {
    title: "Completed",
    status: "completed",
    icon: CircleCheck,
    color: "text-success",
  },
];

function TaskKanban({
  tasks = [],
  onAdd,
  onEdit,
  onDelete,
  onStatusChange,
  saving = false,
}) {
  return (
    <div className="overflow-x-auto">

      <div className="grid grid-cols-3 gap-4 min-w-[850px]">

        {columns.map((column) => {
          const Icon = column.icon;

          const columnTasks = tasks.filter(
            (task) =>
              task.status === column.status
          );

          return (
            <section
              key={column.status}
              className="bg-slate-100 rounded-xl p-3 min-h-80"
            >

              <div className="flex items-center justify-between gap-2 mb-4">

                <div className="flex items-center gap-2">

                  <Icon
                    size={19}
                    className={column.color}
                  />

                  <h3 className="font-semibold text-sm">
                    {column.title}
                  </h3>

                  <span className="bg-white px-2 py-1 rounded-md text-xs">
                    {columnTasks.length}
                  </span>

                </div>

                <button
                  type="button"
                  aria-label={`Add ${column.title} task`}
                  disabled={saving}
                  onClick={() => onAdd(column.status)}
                  className="p-2 hover:bg-white rounded-lg text-text-secondary"
                >
                  <Plus size={18} />
                </button>

              </div>

              <div className="space-y-3">

                {columnTasks.map((task) => (

                  <TaskCard
                    key={task.id}
                    task={task}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onStatusChange={onStatusChange}
                    saving={saving}
                  />

                ))}

                {columnTasks.length === 0 && (
                  <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center text-sm text-text-secondary">
                    No tasks
                  </div>
                )}

              </div>

            </section>
          );
        })}

      </div>

    </div>
  );
}

export default TaskKanban;
