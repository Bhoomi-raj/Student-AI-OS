
import { useState } from "react";

import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";

import {
  initialApplicationForm,
  applicationStatuses,
  applicationTypes,
  applicationSources,
  workModes,
} from "../../constants/applicationOptions";

import {
  getLocalDate,
} from "../../utils/attendanceUtils";

function ApplicationForm({
  application,
  onSubmit,
  onCancel,
  saving = false,
}) {
  const [form, setForm] = useState({
    ...initialApplicationForm,
    ...(application || {}),
  });

  const [error, setError] = useState("");

  function update(key, value) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");

    try {
      await onSubmit(form);
    } catch (error) {
      setError(error.message || "Unable to save application");
    }
  }

  const textFields = [
    {
      key: "company",
      label: "Company Name",
      placeholder: "e.g. Google",
      required: true,
    },
    {
      key: "role",
      label: "Job Role",
      placeholder: "Software Engineering Intern",
      required: true,
    },
    {
      key: "location",
      label: "Location",
      placeholder: "Bengaluru, India",
    },
    {
      key: "compensation",
      label: "Salary / Stipend",
      placeholder: "e.g. ₹50,000/month",
    },
  ];

  const selectFields = [
    {
      key: "type",
      label: "Opportunity Type",
      options: applicationTypes,
    },
    {
      key: "status",
      label: "Application Status",
      options: applicationStatuses,
    },
    {
      key: "workMode",
      label: "Work Mode",
      options: workModes,
    },
    {
      key: "source",
      label: "Application Source",
      options: applicationSources,
    },
  ];

  const dateFields = [
    { key: "appliedDate", label: "Applied Date" },
    { key: "deadline", label: "Application Deadline" },
    { key: "interviewDate", label: "Interview Date" },
    { key: "followUpDate", label: "Follow-up Date" },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-5">

      <h3 className="font-semibold">
        Opportunity Details
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

        {textFields.map((field) => (
          <Input
            key={field.key}
            label={field.label}
            placeholder={field.placeholder}
            required={field.required}
            maxLength={150}
            value={form[field.key]}
            disabled={saving}
            onChange={(event) =>
              update(field.key, event.target.value)
            }
          />
        ))}

        {selectFields.map((field) => (
          <Select
            key={field.key}
            label={field.label}
            options={field.options}
            value={form[field.key]}
            disabled={saving}
            onChange={(event) =>
              update(field.key, event.target.value)
            }
          />
        ))}

      </div>

      <Input
        label="Application URL"
        type="url"
        placeholder="https://careers.company.com/..."
        value={form.applicationUrl}
        disabled={saving}
        onChange={(event) =>
          update("applicationUrl", event.target.value)
        }
      />

      <h3 className="font-semibold border-t border-border pt-4">
        Important Dates
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

        {dateFields.map((field) => (
          <Input
            key={field.key}
            label={field.label}
            type="date"
            value={form[field.key]}
            disabled={saving}
            max={
              field.key === "appliedDate"
                ? getLocalDate()
                : undefined
            }
            onChange={(event) =>
              update(field.key, event.target.value)
            }
          />
        ))}

      </div>

      <h3 className="font-semibold border-t border-border pt-4">
        Recruiter Information
      </h3>

      <Input
        label="Recruiter Name"
        value={form.recruiterName}
        disabled={saving}
        onChange={(event) =>
          update("recruiterName", event.target.value)
        }
      />

      <Input
        label="Recruiter Email"
        type="email"
        value={form.recruiterEmail}
        disabled={saving}
        onChange={(event) =>
          update("recruiterEmail", event.target.value)
        }
      />

      <div>
        <label
          htmlFor="application-notes"
          className="block text-sm font-medium mb-2"
        >
          Notes
        </label>

        <textarea
          id="application-notes"
          rows={4}
          value={form.notes}
          disabled={saving}
          placeholder="Requirements, interview preparation, follow-up details..."
          onChange={(event) =>
            update("notes", event.target.value)
          }
          className="w-full border border-border rounded-lg p-3 text-sm outline-none focus:border-primary"
        />
      </div>

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-3">
        <Button
          variant="outline"
          onClick={onCancel}
          disabled={saving}
        >
          Cancel
        </Button>

        <Button type="submit" disabled={saving}>
          {saving
            ? "Saving..."
            : application
            ? "Update Application"
            : "Add Application"}
        </Button>
      </div>

    </form>
  );
}

export default ApplicationForm;
