
import Card from "../ui/Card";
import Input from "../ui/Input";
import Select from "../ui/Select";

import {
  interviewCategories,
  interviewDifficulties,
  preparationStatuses,
} from "../../constants/interviewOptions";

function InterviewFilters({ filters, onChange }) {
  function update(key, value) {
    onChange({
      ...filters,
      [key]: value,
    });
  }

  const fields = [
    {
      key: "category",
      label: "Category",
      options: interviewCategories,
    },
    {
      key: "difficulty",
      label: "Difficulty",
      options: interviewDifficulties,
    },
    {
      key: "status",
      label: "Preparation Status",
      options: preparationStatuses,
    },
  ];

  return (
    <Card className="space-y-4">

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

        <Input
          label="Search Questions"
          placeholder="Search interview questions..."
          value={filters.search}
          onChange={(event) =>
            update("search", event.target.value)
          }
        />

        {fields.map((field) => (
          <Select
            key={field.key}
            label={field.label}
            options={[
              { label: "All", value: "all" },
              ...field.options,
            ]}
            value={filters[field.key]}
            onChange={(event) =>
              update(field.key, event.target.value)
            }
          />
        ))}

      </div>

      <label className="flex items-center gap-2 text-sm cursor-pointer">

        <input
          type="checkbox"
          checked={filters.bookmarked}
          onChange={(event) =>
            update("bookmarked", event.target.checked)
          }
          className="accent-primary"
        />

        Show bookmarked questions only

      </label>

    </Card>
  );
}

export default InterviewFilters;
