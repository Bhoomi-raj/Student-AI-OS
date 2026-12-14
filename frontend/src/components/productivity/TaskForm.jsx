

import { useState } from "react";
import { Save } from "lucide-react";

import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";

import {
  taskCategories,
  taskPriorities,
  taskStatuses,
  initialTaskForm,
} from "../../constants/taskOptions";

import {
  getLocalDate,
  isValidDate,
} from "../../utils/attendanceUtils";

function TaskForm({
  task,
  initialStatus = "pending",
  onSubmit,
  onCancel,
  saving = false,
}) {
  const [form, setForm] = useState(() =>
    task
      ? {
          title: task.title,
          description: task.description || "",
          category: task.category,
          priority: task.priority,
          status: task.status,
          dueDate: task.dueDate || "",
          estimatedMinutes: task.estimatedMinutes,
        }
      : {
          ...initialTaskForm,
          status: initialStatus,
          dueDate: getLocalDate(),
        }
  );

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

    if (!form.title.trim()) {
      setError("Task title is required");
      return;
    }

    if (
      form.dueDate &&
      !isValidDate(form.dueDate)
    ) {
      setError("Enter a valid due date");
      return;
    }

    const minutes = Number(
      form.estimatedMinutes
    );

    if (
      !Number.isInteger(minutes) ||
      minutes < 1 ||
      minutes > 6000
    ) {
      setError("Enter a valid estimated duration");
      return;
    }

    try {
      await onSubmit({
        ...form,
        title: form.title.trim(),
        description: form.description.trim(),
        estimatedMinutes: minutes,
        dueDate: form.dueDate || null,
      });
    } catch (error) {
      setError(
        error.message || "Unable to save task"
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
          label="Task Title"
          placeholder="Enter task title"
          value={form.title}
          maxLength={150}
          required
          onChange={(event) =>
            updateField("title", event.target.value)
          }
        />

        <div>

          <label
            htmlFor="task-description"
            className="block text-sm font-medium mb-2"
          >
            Description
          </label>

          <textarea
            id="task-description"
            rows={3}
            value={form.description}
            placeholder="Describe your task..."
            onChange={(event) =>
              updateField(
                "description",
                event.target.value
              )
            }
            className="w-full border border-border rounded-lg p-3 text-sm bg-surface outline-none focus:border-primary"
          />

        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

          <Select
            label="Category"
            options={taskCategories}
            value={form.category}
            onChange={(event) =>
              updateField(
                "category",
                event.target.value
              )
            }
          />

          <Select
            label="Priority"
            options={taskPriorities}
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
            options={taskStatuses}
            value={form.status}
            onChange={(event) =>
              updateField(
                "status",
                event.target.value
              )
            }
          />

          <Input
            label="Estimated Minutes"
            type="number"
            min={1}
            max={6000}
            step={1}
            required
            value={form.estimatedMinutes}
            onChange={(event) =>
              updateField(
                "estimatedMinutes",
                event.target.value
              )
            }
          />

        </div>

        <Input
          label="Due Date"
          type="date"
          value={form.dueDate}
          onChange={(event) =>
            updateField(
              "dueDate",
              event.target.value
            )
          }
        />

        {error && (
          <p
            role="alert"
            className="text-sm text-danger"
          >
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
              : task
              ? "Save Changes"
              : "Create Task"}
          </Button>

        </div>

      </fieldset>

    </form>
  );
}

export default TaskForm;
