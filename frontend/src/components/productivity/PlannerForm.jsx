
import { useState } from "react";
import { Sparkles } from "lucide-react";

import Card from "../ui/Card";
import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";

import {
  initialPlannerSettings,
  plannerModes,
  studyBlockOptions,
  breakOptions,
} from "../../constants/plannerOptions";

import {
  getLocalDate,
} from "../../utils/attendanceUtils";

import {
  validatePlannerSettings,
} from "../../utils/plannerUtils";

function PlannerForm({
  onGenerate,
  generating = false,
}) {
  const [form, setForm] = useState({
    ...initialPlannerSettings,
    date: getLocalDate(),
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
      const settings = {
        ...form,
        availableHours: Number(form.availableHours),
        blockMinutes: Number(form.blockMinutes),
        breakMinutes: Number(form.breakMinutes),
      };

      validatePlannerSettings(settings);

      await onGenerate(settings);
    } catch (error) {
      setError(error.message);
    }
  }

  const sources = [
    ["includeTasks", "Pending Tasks"],
    ["includeExams", "Upcoming Exams"],
    ["includeAssignments", "Pending Assignments"],
    ["includeRevision", "Subject Revision"],
  ];

  return (
    <Card>
      <h3 className="font-semibold text-lg">
        Configure Study Plan
      </h3>

      <p className="text-sm text-text-secondary mt-1 mb-5">
        Customize your available study time.
      </p>

      <form onSubmit={handleSubmit}>
        <fieldset
          disabled={generating}
          className="space-y-4"
        >
          <Input
            label="Plan Date"
            type="date"
            required
            min={getLocalDate()}
            value={form.date}
            onChange={(event) =>
              updateField("date", event.target.value)
            }
          />

          <Input
            label="Start Time"
            type="time"
            required
            value={form.startTime}
            onChange={(event) =>
              updateField(
                "startTime",
                event.target.value
              )
            }
          />

          <Input
            label="Available Hours"
            type="number"
            min="0.5"
            max="16"
            step="0.5"
            required
            value={form.availableHours}
            onChange={(event) =>
              updateField(
                "availableHours",
                event.target.value
              )
            }
          />

          <Select
            label="Study Block Duration"
            options={studyBlockOptions}
            value={form.blockMinutes}
            onChange={(event) =>
              updateField(
                "blockMinutes",
                event.target.value
              )
            }
          />

          <Select
            label="Break Duration"
            options={breakOptions}
            value={form.breakMinutes}
            onChange={(event) =>
              updateField(
                "breakMinutes",
                event.target.value
              )
            }
          />

          <Select
            label="Planning Mode"
            options={plannerModes}
            value={form.mode}
            onChange={(event) =>
              updateField("mode", event.target.value)
            }
          />

          <div className="border-t border-border pt-4 space-y-3">
            <p className="text-sm font-semibold">
              Include in Study Plan
            </p>

            {sources.map(([field, label]) => (
              <label
                key={field}
                className="flex items-center gap-3 text-sm cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={form[field]}
                  className="accent-primary w-4 h-4"
                  onChange={(event) =>
                    updateField(
                      field,
                      event.target.checked
                    )
                  }
                />

                {label}
              </label>
            ))}
          </div>

          {error && (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          )}

          <Button
            type="submit"
            icon={Sparkles}
            disabled={generating}
            className="w-full justify-center"
          >
            {generating
              ? "Generating..."
              : "Generate Study Plan"}
          </Button>
        </fieldset>
      </form>
    </Card>
  );
}

export default PlannerForm;
