
import { useState } from "react";

import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";

import {
  careerRoles,
  initialRoadmapForm,
} from "../../constants/roadmapOptions";

import {
  roadmapTemplates,
} from "../../data/mock/roadmapTemplates";

import {
  getLocalDate,
} from "../../utils/attendanceUtils";

function RoadmapForm({
  onSubmit,
  onCancel,
  saving = false,
}) {
  const [form, setForm] = useState({
    ...initialRoadmapForm,
    title: "SDE Career Roadmap",
    startDate: getLocalDate(),
  });

  const [error, setError] = useState("");

  const template = roadmapTemplates[form.role];

  function update(key, value) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));

    setError("");
  }

  function changeRole(role) {
    const selected = careerRoles.find(
      (item) => item.value === role
    );

    setForm((previous) => ({
      ...previous,
      role,
      title: `${selected.label} Roadmap`,
      durationWeeks: selected.recommendedWeeks,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");

    try {
      await onSubmit({
        ...form,
        durationWeeks: Number(form.durationWeeks),
        dailyHours: Number(form.dailyHours),
      });
    } catch (error) {
      setError(
        error.message || "Unable to create roadmap"
      );
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4"
    >

      <Select
        label="Target Career Role"
        options={careerRoles}
        value={form.role}
        disabled={saving}
        onChange={(event) =>
          changeRole(event.target.value)
        }
      />

      <Input
        label="Roadmap Title"
        value={form.title}
        required
        maxLength={150}
        disabled={saving}
        onChange={(event) =>
          update("title", event.target.value)
        }
      />

      <Input
        label="Start Date"
        type="date"
        value={form.startDate}
        required
        disabled={saving}
        onChange={(event) =>
          update("startDate", event.target.value)
        }
      />

      <div className="grid grid-cols-2 gap-4">

        <Input
          label="Duration (Weeks)"
          type="number"
          min={4}
          max={104}
          value={form.durationWeeks}
          required
          disabled={saving}
          onChange={(event) =>
            update("durationWeeks", event.target.value)
          }
        />

        <Input
          label="Daily Study Hours"
          type="number"
          min={0.5}
          max={16}
          step={0.5}
          value={form.dailyHours}
          required
          disabled={saving}
          onChange={(event) =>
            update("dailyHours", event.target.value)
          }
        />

      </div>

      <div className="bg-primary-light rounded-xl p-4">

        <h4 className="font-semibold text-primary mb-3">
          Roadmap Preview
        </h4>

        <div className="space-y-2">

          {template?.phases.map((phase, index) => (
            <p
              key={index}
              className="text-sm text-text-primary"
            >
              {index + 1}. {phase.title}
            </p>
          ))}

        </div>

        <p className="text-xs text-text-secondary mt-3">
          {template?.phases.length || 0} learning phases
        </p>

      </div>

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-3">

        <Button
          variant="outline"
          disabled={saving}
          onClick={onCancel}
        >
          Cancel
        </Button>

        <Button type="submit" disabled={saving}>
          {saving ? "Creating..." : "Generate Roadmap"}
        </Button>

      </div>

    </form>
  );
}

export default RoadmapForm;
