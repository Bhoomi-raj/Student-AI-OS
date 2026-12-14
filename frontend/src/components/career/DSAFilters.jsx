
import Card from "../ui/Card";
import Input from "../ui/Input";
import Select from "../ui/Select";

import {
  dsaPlatforms,
  dsaDifficulties,
  dsaStatuses,
  dsaTopics,
} from "../../constants/dsaOptions";

function DSAFilters({ filters, onChange }) {
  function update(key, value) {
    onChange({
      ...filters,
      [key]: value,
    });
  }

  const selectFields = [
    {
      key: "platform",
      label: "Platform",
      options: dsaPlatforms,
    },
    {
      key: "difficulty",
      label: "Difficulty",
      options: dsaDifficulties,
    },
    {
      key: "status",
      label: "Status",
      options: dsaStatuses,
    },
    {
      key: "topic",
      label: "Topic",
      options: dsaTopics.map((topic) => ({
        label: topic,
        value: topic,
      })),
    },
  ];

  return (
    <Card className="space-y-4">

      <Input
        label="Search Problems"
        placeholder="Search by title or topic..."
        value={filters.search}
        onChange={(event) =>
          update("search", event.target.value)
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

        {selectFields.map((field) => (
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

      <div className="flex flex-wrap gap-5">

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={filters.bookmarked}
            onChange={(event) =>
              update("bookmarked", event.target.checked)
            }
            className="accent-primary"
          />
          Bookmarked only
        </label>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={filters.revision}
            onChange={(event) =>
              update("revision", event.target.checked)
            }
            className="accent-primary"
          />
          Needs revision
        </label>

      </div>

    </Card>
  );
}

export default DSAFilters;
