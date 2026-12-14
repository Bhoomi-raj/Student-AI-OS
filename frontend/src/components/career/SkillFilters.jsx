
import { Search } from "lucide-react";

import Card from "../ui/Card";
import Select from "../ui/Select";

import {
  skillCategories,
  skillLevels,
  skillSortOptions,
} from "../../constants/skillOptions";

function SkillFilters({
  filters,
  onChange,
  sortBy,
  onSortChange,
}) {
  function updateFilter(key, value) {
    onChange({
      ...filters,
      [key]: value,
    });
  }

  return (
    <Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-end">

        <div>

          <label
            htmlFor="skill-search"
            className="block text-sm font-medium mb-2"
          >
            Search Skills
          </label>

          <div className="relative">

            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
            />

            <input
              id="skill-search"
              value={filters.search}
              onChange={(event) =>
                updateFilter(
                  "search",
                  event.target.value
                )
              }
              placeholder="Search skills..."
              className="w-full pl-10 pr-3 py-2.5 border border-border rounded-lg text-sm outline-none focus:border-primary"
            />

          </div>

        </div>

        <Select
          label="Category"
          options={[
            { label: "All Categories", value: "all" },
            ...skillCategories,
          ]}
          value={filters.category}
          onChange={(event) =>
            updateFilter(
              "category",
              event.target.value
            )
          }
        />

        <Select
          label="Proficiency Level"
          options={[
            { label: "All Levels", value: "all" },
            ...skillLevels,
          ]}
          value={filters.level}
          onChange={(event) =>
            updateFilter(
              "level",
              event.target.value
            )
          }
        />

        <Select
          label="Sort By"
          options={skillSortOptions}
          value={sortBy}
          onChange={(event) =>
            onSortChange(event.target.value)
          }
        />

      </div>

    </Card>
  );
}

export default SkillFilters;
