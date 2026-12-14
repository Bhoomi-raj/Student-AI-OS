
import { Search } from "lucide-react";

import Card from "../ui/Card";

function AssignmentFilters({
  subjects = [],
  filters,
  onChange,
}) {
  function updateFilter(field, value) {
    onChange({
      ...filters,
      [field]: value,
    });
  }

  const selectClass =
    "border border-border bg-surface rounded-lg px-3 py-2 text-sm";

  return (
    <Card>

      <div className="flex flex-wrap gap-3">

        <div className="relative flex-1 min-w-48">

          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
          />

          <input
            aria-label="Search assignments"
            type="search"
            placeholder="Search assignments..."
            value={filters.search}
            onChange={(event) =>
              updateFilter(
                "search",
                event.target.value
              )
            }
            className="w-full border border-border rounded-lg pl-10 pr-3 py-2 text-sm"
          />

        </div>

        <select
          aria-label="Filter by subject"
          value={filters.subject}
          onChange={(event) =>
            updateFilter(
              "subject",
              event.target.value
            )
          }
          className={selectClass}
        >

          <option value="all">All Subjects</option>

          {subjects.map((subject) => (

            <option
              key={subject.id}
              value={subject.id}
            >
              {subject.name}
            </option>

          ))}

        </select>

        <select
          aria-label="Filter by status"
          value={filters.status}
          onChange={(event) =>
            updateFilter(
              "status",
              event.target.value
            )
          }
          className={selectClass}
        >

          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="in_progress">In Progress</option>
          <option value="submitted">Submitted</option>
          <option value="graded">Graded</option>
          <option value="overdue">Overdue</option>

        </select>

        <select
          aria-label="Filter by priority"
          value={filters.priority}
          onChange={(event) =>
            updateFilter(
              "priority",
              event.target.value
            )
          }
          className={selectClass}
        >

          <option value="all">All Priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>

        </select>

      </div>

    </Card>
  );
}

export default AssignmentFilters;
