
import { useState } from "react";
import { Save } from "lucide-react";

import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";

import {
  sessionCategories,
  initialSessionForm,
} from "../../constants/sessionOptions";

import {
  getLocalDate,
  isValidDate,
} from "../../utils/attendanceUtils";

function SessionForm({
  session,
  tasks = [],
  onSubmit,
  onCancel,
  saving = false,
}) {
  const [form, setForm] = useState(() =>
    session
      ? {
          title: session.title,

          category: session.category,

          date: session.date,

          hours: Math.floor(
            session.durationMinutes / 60
          ),

          minutes:
            session.durationMinutes % 60,

          taskId: session.taskId
            ? String(session.taskId)
            : "",

          notes: session.notes || "",
        }
      : {
          ...initialSessionForm,
          date: getLocalDate(),
        }
  );

  const [error, setError] = useState("");

  const duration =
    Number(form.hours) * 60 +
    Number(form.minutes);

  function updateField(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  const taskOptions = [
    { label: "No linked task", value: "" },

    ...tasks.map((task) => ({
      label: task.title,
      value: String(task.id),
    })),
  ];

  if (
    form.taskId &&
    !tasks.some(
      (task) =>
        String(task.id) === form.taskId
    )
  ) {
    taskOptions.push({
      label: "Previously linked task (deleted)",
      value: form.taskId,
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");

    if (!form.title.trim()) {
      setError("Session title is required");
      return;
    }

    if (
      !isValidDate(form.date) ||
      form.date > getLocalDate()
    ) {
      setError("Enter a valid study date");
      return;
    }

    const hours = Number(form.hours);
    const minutes = Number(form.minutes);

    if (
      !Number.isInteger(hours) ||
      !Number.isInteger(minutes) ||
      hours < 0 ||
      minutes < 0 ||
      minutes > 59 ||
      duration < 1 ||
      duration > 1440
    ) {
      setError("Enter a valid study duration");
      return;
    }

    try {
      await onSubmit({
        title: form.title.trim(),

        category: form.category,

        date: form.date,

        durationMinutes: duration,

        taskId: form.taskId
          ? Number(form.taskId)
          : null,

        notes: form.notes.trim(),
      });
    } catch (error) {
      setError(
        error.message || "Unable to save session"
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
          label="Session Title"
          value={form.title}
          required
          maxLength={150}
          placeholder="What did you study?"
          onChange={(event) =>
            updateField("title", event.target.value)
          }
        />

        <Select
          label="Category"
          options={sessionCategories}
          value={form.category}
          onChange={(event) =>
            updateField(
              "category",
              event.target.value
            )
          }
        />

        <div className="grid grid-cols-2 gap-4">

          <Input
            label="Hours"
            type="number"
            min={0}
            max={24}
            step={1}
            required
            value={form.hours}
            onChange={(event) =>
              updateField("hours", event.target.value)
            }
          />

          <Input
            label="Minutes"
            type="number"
            min={0}
            max={59}
            step={1}
            required
            value={form.minutes}
            onChange={(event) =>
              updateField(
                "minutes",
                event.target.value
              )
            }
          />

        </div>

        <div className="bg-primary-light text-primary rounded-lg p-3 text-sm">
          Total duration: {duration} minutes
        </div>

        <Input
          label="Study Date"
          type="date"
          required
          max={getLocalDate()}
          value={form.date}
          onChange={(event) =>
            updateField("date", event.target.value)
          }
        />

        <Select
          label="Linked Task (Optional)"
          options={taskOptions}
          value={form.taskId}
          onChange={(event) =>
            updateField("taskId", event.target.value)
          }
        />

        <div>

          <label
            htmlFor="session-notes"
            className="block text-sm font-medium mb-2"
          >
            Session Notes
          </label>

          <textarea
            id="session-notes"
            rows={3}
            value={form.notes}
            placeholder="What did you learn?"
            onChange={(event) =>
              updateField("notes", event.target.value)
            }
            className="w-full border border-border rounded-lg p-3 text-sm bg-surface outline-none focus:border-primary"
          />

        </div>

        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-3 pt-3">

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
              : session
              ? "Save Changes"
              : "Log Session"}
          </Button>

        </div>

      </fieldset>

    </form>
  );
}

export default SessionForm;
