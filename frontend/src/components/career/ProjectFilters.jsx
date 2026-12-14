
import Card from "../ui/Card";
import Input from "../ui/Input";
import Select from "../ui/Select";

import {
  projectCategories,
  projectStatuses,
  projectSortOptions,
} from "../../constants/projectOptions";

function ProjectFilters({
  filters,
  onChange,
  sortBy,
  onSortChange,
}) {
  function update(key, value) {
    onChange({
      ...filters,
      [key]: value,
    });
  }

  return (
    <Card className="space-y-4">

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

        <Input
          label="Search Projects"
          placeholder="Search title or technology..."
          value={filters.search}
          onChange={(event) =>
            update("search", event.target.value)
          }
        />

        <Select
          label="Category"
          options={[
            { label: "All Categories", value: "all" },
            ...projectCategories,
          ]}
          value={filters.category}
          onChange={(event) =>
            update("category", event.target.value)
          }
        />

        <Select
          label="Status"
          options={[
            { label: "All Statuses", value: "all" },
            ...projectStatuses,
          ]}
          value={filters.status}
          onChange={(event) =>
            update("status", event.target.value)
          }
        />

        <Select
          label="Sort By"
          options={projectSortOptions}
          value={sortBy}
          onChange={(event) =>
            onSortChange(event.target.value)
          }
        />

      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={filters.featured}
          onChange={(event) =>
            update("featured", event.target.checked)
          }
          className="accent-primary"
        />
        Featured projects only
      </label>

    </Card>
  );
}

export default ProjectFilters;
