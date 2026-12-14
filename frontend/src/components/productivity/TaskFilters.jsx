
import {
  Search,
  LayoutList,
  Columns3,
} from "lucide-react";

import Card from "../ui/Card";
import Select from "../ui/Select";

import {
  taskCategories,
  taskPriorities,
  taskStatuses,
} from "../../constants/taskOptions";

function TaskFilters({
  filters,
  onChange,
  view,
  setView,
}) {
  function updateFilter(field, value) {
    onChange({
      ...filters,
      [field]: value,
    });
  }

  return (
    <Card>

      <div className="flex flex-wrap items-center gap-3">

        <div className="relative flex-1 min-w-48">

          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
          />

          <input
            value={filters.search}
            onChange={(event) =>
              updateFilter(
                "search",
                event.target.value
              )
            }
            placeholder="Search tasks..."
            aria-label="Search tasks"
            className="w-full border border-border rounded-lg pl-10 pr-3 py-2.5 text-sm outline-none focus:border-primary"
          />

        </div>

        <div className="flex border border-border rounded-lg p-1">

          <button
            type="button"
            aria-label="List view"
            aria-pressed={view === "list"}
            onClick={() => setView("list")}
            className={`p-2 rounded-md ${
              view === "list"
                ? "bg-primary-light text-primary"
                : "text-text-secondary"
            }`}
          >
            <LayoutList size={19} />
          </button>

          <button
            type="button"
            aria-label="Kanban view"
            aria-pressed={view === "kanban"}
            onClick={() => setView("kanban")}
            className={`p-2 rounded-md ${
              view === "kanban"
                ? "bg-primary-light text-primary"
                : "text-text-secondary"
            }`}
          >
            <Columns3 size={19} />
          </button>

        </div>

      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 mt-4">

        <Select
          label="Category"
          value={filters.category}
          options={[
            { label: "All Categories", value: "all" },
            ...taskCategories,
          ]}
          onChange={(event) =>
            updateFilter(
              "category",
              event.target.value
            )
          }
        />

        <Select
          label="Priority"
          value={filters.priority}
          options={[
            { label: "All Priorities", value: "all" },
            ...taskPriorities,
          ]}
          onChange={(event) =>
            updateFilter(
              "priority",
              event.target.value
            )
          }
        />

        <Select
          label="Status"
          value={filters.status}
          options={[
            { label: "All Statuses", value: "all" },
            ...taskStatuses,
            { label: "Overdue", value: "overdue" },
          ]}
          onChange={(event) =>
            updateFilter(
              "status",
              event.target.value
            )
          }
        />

        <Select
          label="Sort By"
          value={filters.sortBy}
          options={[
            { label: "Deadline", value: "deadline" },
            { label: "Priority", value: "priority" },
            { label: "Newest", value: "newest" },
            { label: "Title", value: "title" },
          ]}
          onChange={(event) =>
            updateFilter(
              "sortBy",
              event.target.value
            )
          }
        />

      </div>

    </Card>
  );
}

export default TaskFilters;
