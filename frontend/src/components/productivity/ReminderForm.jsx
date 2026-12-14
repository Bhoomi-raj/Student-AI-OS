
import { useState } from "react";
import { Save } from "lucide-react";

import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";

import {
  reminderCategories,
  reminderPriorities,
  initialReminderForm,
} from "../../constants/reminderOptions";

import {
  getLocalDate,
} from "../../utils/attendanceUtils";

import {
  getLocalTime,
} from "../../utils/reminderUtils";

function ReminderForm({
  reminder,
  onSubmit,
  onCancel,
  saving = false,
}) {
  const [form, setForm] = useState(() => {
    const nextHour = new Date(
      Date.now() + 60 * 60000
    );

    return reminder
      ? { ...reminder }
      : {
          ...initialReminderForm,
          date: getLocalDate(nextHour),
          time: getLocalTime(nextHour),
        };
  });

  const [error, setError] = useState("");

  function updateField(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");

    try {
      if (!form.title.trim()) {
        throw new Error(
          "Reminder title is required"
        );
      }

      await onSubmit({
        title: form.title.trim(),
        description: form.description?.trim() || "",
        category: form.category,
        priority: form.priority,
        date: form.date,
        time: form.time,
      });
    } catch (error) {
      setError(
        error.message || "Unable to save reminder"
      );
    }
  }

  return (
    <form onSubmit={handleSubmit}>

      <fieldset
        disabled={saving}
        className="space-y-4"
      >

        <Input
          label="Reminder Title"
          required
          maxLength={150}
          value={form.title}
          placeholder="What should we remind you about?"
          onChange={(event) =>
            updateField("title", event.target.value)
          }
        />

        <div className="grid grid-cols-2 gap-4">

          <Select
            label="Category"
            options={reminderCategories}
            value={form.category}
            onChange={(event) =>
              updateField("category", event.target.value)
            }
          />

          <Select
            label="Priority"
            options={reminderPriorities}
            value={form.priority}
            onChange={(event) =>
              updateField("priority", event.target.value)
            }
          />

        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

          <Input
            label="Date"
            type="date"
            required
            value={form.date}
            onChange={(event) =>
              updateField("date", event.target.value)
            }
          />

          <Input
            label="Time"
            type="time"
            required
            value={form.time}
            onChange={(event) =>
              updateField("time", event.target.value)
            }
          />

        </div>

        <div>

          <label
            htmlFor="reminder-description"
            className="block text-sm font-medium mb-2"
          >
            Description
          </label>

          <textarea
            id="reminder-description"
            rows={3}
            value={form.description || ""}
            onChange={(event) =>
              updateField(
                "description",
                event.target.value
              )
            }
            placeholder="Additional details..."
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
          >
            Cancel
          </Button>

          <Button
            type="submit"
            icon={Save}
            disabled={saving}
          >
            {saving
              ? "Saving..."
              : reminder
              ? "Save Changes"
              : "Create Reminder"}
          </Button>

        </div>

      </fieldset>

    </form>
  );
}

export default ReminderForm;
