
import Card from "../ui/Card";
import Input from "../ui/Input";
import Select from "../ui/Select";

import {
  applicationStatuses,
  applicationTypes,
  workModes,
} from "../../constants/applicationOptions";

function ApplicationFilters({ filters, onChange }) {
  function update(key, value) {
    onChange({
      ...filters,
      [key]: value,
    });
  }

  const fields = [
    {
      key: "status",
      label: "Status",
      options: applicationStatuses,
    },
    {
      key: "type",
      label: "Opportunity Type",
      options: applicationTypes,
    },
    {
      key: "workMode",
      label: "Work Mode",
      options: workModes,
    },
  ];

  return (
    <Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

        <Input
          label="Search Applications"
          placeholder="Company, role, location..."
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

    </Card>
  );
}

export default ApplicationFilters;
