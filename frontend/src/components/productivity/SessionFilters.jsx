
import { Search } from "lucide-react";

import Card from "../ui/Card";
import Select from "../ui/Select";

import {
  sessionCategories,
  sessionSources,
} from "../../constants/sessionOptions";

function SessionFilters({
  filters,
  onChange,
}) {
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
          aria-label="Search study sessions"
          value={filters.search}
          placeholder="Search study sessions..."
          onChange={(event) =>
            updateFilter("search", event.target.value)
          }
          className="w-full border border-border rounded-lg pl-10 pr-3 py-2.5 text-sm outline-none focus:border-primary"
        />

      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

        <Select
          label="Category"
          value={filters.category}
          options={[
            { label: "All Categories", value: "all" },
            ...sessionCategories,
          ]}
          onChange={(event) =>
            updateFilter(
              "category",
              event.target.value
            )
          }
        />

        <Select
          label="Source"
          value={filters.source}
          options={[
            { label: "All Sources", value: "all" },
            ...sessionSources,
          ]}
          onChange={(event) =>
            updateFilter(
              "source",
              event.target.value
            )
          }
        />

        <Select
          label="Period"
          value={filters.period}
          options={[
            { label: "All Time", value: "all" },
            { label: "Today", value: "today" },
            { label: "Last 7 Days", value: "week" },
            { label: "Last 30 Days", value: "month" },
          ]}
          onChange={(event) =>
            updateFilter(
              "period",
              event.target.value
            )
          }
        />

      </div>

    </Card>
  );
}

export default SessionFilters;
