
import { Search } from "lucide-react";

import Card from "../ui/Card";
import Select from "../ui/Select";

import {
  reminderCategories,
  reminderPriorities,
  reminderStatuses,
} from "../../constants/reminderOptions";

function ReminderFilters({ filters, onChange }) {
  function updateFilter(field, value) {
    onChange({
      ...filters,
      [field]: value,
    });
  }

  return (
    <Card className="space-y-4">

      <div className="relative">

        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
        />

        <input
          aria-label="Search reminders"
          placeholder="Search reminders..."
          value={filters.search}
          onChange={(event) =>
            updateFilter("search", event.target.value)
          }
          className="w-full border border-border rounded-lg pl-10 pr-3 py-2.5 text-sm outline-none focus:border-primary"
        />

      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

        <Select
          label="Category"
          options={[
            { label: "All Categories", value: "all" },
            ...reminderCategories,
          ]}
          value={filters.category}
          onChange={(event) =>
            updateFilter("category", event.target.value)
          }
        />

        <Select
          label="Priority"
          options={[
            { label: "All Priorities", value: "all" },
            ...reminderPriorities,
          ]}
          value={filters.priority}
          onChange={(event) =>
            updateFilter("priority", event.target.value)
          }
        />

        <Select
          label="Status"
          options={[
            { label: "All Statuses", value: "all" },
            ...reminderStatuses,
          ]}
          value={filters.status}
          onChange={(event) =>
            updateFilter("status", event.target.value)
          }
        />

      </div>

    </Card>
  );
}

export default ReminderFilters;
