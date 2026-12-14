
import { useState } from "react";
import { Save } from "lucide-react";

import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";

import {
  assignmentPriorities,
  initialAssignmentForm,
} from "../../constants/assignmentOptions";

import {
  getLocalDate,
  isValidDate,
} from "../../utils/attendanceUtils";

const supportedStatuses = [
  { label: "Pending", value: "pending" },
  { label: "In Progress", value: "in_progress" },
  { label: "Completed", value: "completed" },
  { label: "Submitted", value: "submitted" },
];

function AssignmentForm({
  subjects = [],
  assignment,
  onSubmit,
  onCancel,
  saving = false,
}) {
  const [form, setForm] = useState(() => ({
    ...initialAssignmentForm,

    subjectId: subjects[0]?.id ?? "",
    title: "",
    description: "",
    assignedDate: getLocalDate(),
    dueDate: getLocalDate(),
    priority: "medium",
    status: "pending",

    ...assignment,

    assignedDate:
      assignment?.assignedDate || getLocalDate(),

    status:
      assignment?.status === "graded"
        ? "submitted"
        : assignment?.status || "pending",
  }));

  const [error, setError] = useState("");

  function updateField(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (saving) return;

    if (!form.title.trim()) {
      setError("Assignment title is required");
      return;
    }

    if (
      !subjects.some(
        (subject) =>
          subject.id === Number(form.subjectId)
      )
    ) {
      setError("Select a valid subject");
      return;
    }

    if (!isValidDate(form.assignedDate)) {
      setError("Select a valid assigned date");
      return;
    }

    if (!isValidDate(form.dueDate)) {
      setError("Select a valid deadline");
      return;
    }

    if (form.dueDate < form.assignedDate) {
      setError(
        "Deadline cannot be before the assigned date"
      );
      return;
    }

    try {
      await onSubmit({
        subjectId: Number(form.subjectId),
        title: form.title.trim(),
        description: form.description?.trim() || "",
        assignedDate: form.assignedDate,
        dueDate: form.dueDate,
        priority: form.priority,
        status: form.status,
      });
    } catch (error) {
      setError(
        error.message || "Unable to save assignment"
      );
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5"
    >
      <fieldset
        disabled={saving}
        className="space-y-4"
      >
        <Input
          label="Assignment Title"
          required
          maxLength={255}
          placeholder="Enter assignment title"
          value={form.title}
          onChange={(event) =>
            updateField("title", event.target.value)
          }
        />

        <Select
          label="Subject"
          value={form.subjectId}
          disabled={Boolean(assignment)}
          options={subjects.map((subject) => ({
            label: subject.name,
            value: subject.id,
          }))}
          onChange={(event) =>
            updateField(
              "subjectId",
              event.target.value
            )
          }
        />

        <div>
          <label
            htmlFor="assignment-description"
            className="block text-sm font-medium mb-2"
          >
            Description
          </label>

          <textarea
            id="assignment-description"
            rows={4}
            value={form.description || ""}
            placeholder="Assignment requirements..."
            onChange={(event) =>
              updateField(
                "description",
                event.target.value
              )
            }
            className="w-full border border-border rounded-lg p-3 text-sm bg-surface"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Assigned Date"
            type="date"
            required
            value={form.assignedDate}
            onChange={(event) =>
              updateField(
                "assignedDate",
                event.target.value
              )
            }
          />

          <Input
            label="Deadline"
            type="date"
            required
            min={form.assignedDate}
            value={form.dueDate}
            onChange={(event) =>
              updateField(
                "dueDate",
                event.target.value
              )
            }
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Select
            label="Priority"
            options={assignmentPriorities}
            value={form.priority}
            onChange={(event) =>
              updateField(
                "priority",
                event.target.value
              )
            }
          />

          <Select
            label="Status"
            options={supportedStatuses}
            value={form.status}
            onChange={(event) =>
              updateField(
                "status",
                event.target.value
              )
            }
          />
        </div>
      </fieldset>

      {error && (
        <p
          role="alert"
          className="text-sm text-danger"
        >
          {error}
        </p>
      )}

      <div className="flex justify-end gap-3 border-t border-border pt-4">
        <Button
          variant="outline"
          disabled={saving}
          onClick={onCancel}
        >
          Cancel
        </Button>

        <Button
          type="submit"
          icon={Save}
          disabled={
            saving || subjects.length === 0
          }
        >
          {saving
            ? "Saving..."
            : assignment
              ? "Save Changes"
              : "Add Assignment"}
        </Button>
      </div>
    </form>
  );
}

export default AssignmentForm;
