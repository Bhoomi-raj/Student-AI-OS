
import { useState } from "react";
import { Save } from "lucide-react";

import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";
import ProgressBar from "../ui/ProgressBar";

import {
  goalCategories,
  goalPeriods,
  initialGoalForm,
} from "../../constants/goalOptions";

import {
  getLocalDate,
} from "../../utils/attendanceUtils";

function GoalForm({
  goal,
  onSubmit,
  onCancel,
  saving = false,
}) {
  const [form, setForm] = useState(() =>
    goal
      ? { ...goal }
      : {
          ...initialGoalForm,
          startDate: getLocalDate(),
          deadline: getLocalDate(),
        }
  );

  const [error, setError] = useState("");

  function updateField(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  const target = Number(form.targetValue);
  const current = Number(form.currentValue);

  const progress = target > 0
    ? Math.max(
        0,
        Math.min(100, current / target * 100)
      )
    : 0;

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");

    try {
      if (!form.title.trim()) {
        throw new Error("Goal title is required");
      }

      if (
        !Number.isFinite(target) ||
        !Number.isFinite(current) ||
        target <= 0 ||
        current < 0 ||
        current > target
      ) {
        throw new Error(
          "Enter a valid target and progress"
        );
      }

      if (!form.unit.trim()) {
        throw new Error("Measurement unit is required");
      }

      if (form.deadline < form.startDate) {
        throw new Error(
          "Deadline cannot be before the start date"
        );
      }

      await onSubmit({
        title: form.title.trim(),
        description: form.description?.trim() || "",
        category: form.category,
        period: form.period,
        targetValue: target,
        currentValue: current,
        unit: form.unit.trim(),
        startDate: form.startDate,
        deadline: form.deadline,
      });
    } catch (error) {
      setError(error.message || "Unable to save goal");
    }
  }

  return (
    <form onSubmit={handleSubmit}>

      <fieldset disabled={saving} className="space-y-4">

        <Input
          label="Goal Title"
          required
          maxLength={150}
          value={form.title}
          placeholder="What do you want to achieve?"
          onChange={(event) =>
            updateField("title", event.target.value)
          }
        />

        <div className="grid grid-cols-2 gap-4">

          <Select
            label="Category"
            options={goalCategories}
            value={form.category}
            onChange={(event) =>
              updateField("category", event.target.value)
            }
          />

          <Select
            label="Goal Period"
            options={goalPeriods}
            value={form.period}
            onChange={(event) =>
              updateField("period", event.target.value)
            }
          />

        </div>

        <div className="grid grid-cols-2 gap-4">

          <Input
            label="Target Value"
            type="number"
            min="0.01"
            step="any"
            required
            value={form.targetValue}
            onChange={(event) =>
              updateField("targetValue", event.target.value)
            }
          />

          <Input
            label="Current Progress"
            type="number"
            min={0}
            step="any"
            required
            value={form.currentValue}
            onChange={(event) =>
              updateField("currentValue", event.target.value)
            }
          />

        </div>

        <Input
          label="Measurement Unit"
          required
          value={form.unit}
          placeholder="Problems, hours, chapters..."
          onChange={(event) =>
            updateField("unit", event.target.value)
          }
        />

        <div className="bg-primary-light rounded-lg p-3 space-y-2">

          <div className="flex justify-between text-sm text-primary">
            <span>Goal Progress</span>
            <span>{Math.round(progress)}%</span>
          </div>

          <ProgressBar value={progress} />

        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

          <Input
            label="Start Date"
            type="date"
            required
            value={form.startDate}
            onChange={(event) =>
              updateField("startDate", event.target.value)
            }
          />

          <Input
            label="Deadline"
            type="date"
            required
            min={form.startDate}
            value={form.deadline}
            onChange={(event) =>
              updateField("deadline", event.target.value)
            }
          />

        </div>

        <div>

          <label
            htmlFor="goal-description"
            className="block text-sm font-medium mb-2"
          >
            Description
          </label>

          <textarea
            id="goal-description"
            rows={3}
            value={form.description || ""}
            onChange={(event) =>
              updateField("description", event.target.value)
            }
            placeholder="Describe your goal..."
            className="w-full border border-border rounded-lg p-3 text-sm bg-surface outline-none focus:border-primary"
          />

        </div>

        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-3 pt-3">

          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>

          <Button type="submit" icon={Save} disabled={saving}>
            {saving
              ? "Saving..."
              : goal
              ? "Save Changes"
              : "Create Goal"}
          </Button>

        </div>

      </fieldset>

    </form>
  );
}

export default GoalForm;
