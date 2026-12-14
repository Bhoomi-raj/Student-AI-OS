
import { Search } from "lucide-react";

import Card from "../ui/Card";
import Select from "../ui/Select";

import {
  goalCategories,
  goalPeriods,
  goalStatuses,
} from "../../constants/goalOptions";

function GoalFilters({ filters, onChange }) {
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
          aria-label="Search goals"
          placeholder="Search your goals..."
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
            ...goalCategories,
          ]}
          value={filters.category}
          onChange={(event) =>
            updateFilter("category", event.target.value)
          }
        />

        <Select
          label="Period"
          options={[
            { label: "All Periods", value: "all" },
            ...goalPeriods,
          ]}
          value={filters.period}
          onChange={(event) =>
            updateFilter("period", event.target.value)
          }
        />

        <Select
          label="Status"
          options={[
            { label: "All Statuses", value: "all" },
            ...goalStatuses,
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

export default GoalFilters;
