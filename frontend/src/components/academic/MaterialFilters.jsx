
import { Search, Bookmark } from "lucide-react";

import Card from "../ui/Card";

import {
  materialCategories,
} from "../../constants/materialOptions";

function MaterialFilters({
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
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
          />

          <input
            type="search"
            aria-label="Search materials"
            placeholder="Search study materials..."
            value={filters.search}
            onChange={(event) =>
              updateFilter("search", event.target.value)
            }
            className="w-full border border-border rounded-lg pl-10 pr-3 py-2 text-sm"
          />

        </div>

        <select
          aria-label="Filter by subject"
          value={filters.subject}
          onChange={(event) =>
            updateFilter("subject", event.target.value)
          }
          className={selectClass}
        >

          <option value="all">All Subjects</option>

          {subjects.map((subject) => (
            <option key={subject.id} value={subject.id}>
              {subject.name}
            </option>
          ))}

        </select>

        <select
          aria-label="Filter by category"
          value={filters.category}
          onChange={(event) =>
            updateFilter("category", event.target.value)
          }
          className={selectClass}
        >

          <option value="all">All Categories</option>

          {materialCategories.map((category) => (
            <option
              key={category.value}
              value={category.value}
            >
              {category.label}
            </option>
          ))}

        </select>

        <button
          type="button"
          aria-pressed={filters.bookmarked}
          onClick={() =>
            updateFilter(
              "bookmarked",
              !filters.bookmarked
            )
          }
          className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm ${
            filters.bookmarked
              ? "bg-warning-light text-warning border-warning"
              : "border-border text-text-secondary"
          }`}
        >
          <Bookmark size={16} />
          Bookmarked
        </button>

      </div>

    </Card>
  );
}

export default MaterialFilters;
