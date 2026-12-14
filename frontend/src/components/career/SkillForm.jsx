
import { useState } from "react";

import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";

import {
  initialSkillForm,
  skillCategories,
} from "../../constants/skillOptions";

import {
  getSkillLevel,
} from "../../utils/skillUtils";

function SkillForm({
  skill,
  onSubmit,
  onCancel,
  saving = false,
}) {
  const [form, setForm] = useState({
    ...initialSkillForm,
    ...(skill || {}),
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
      await onSubmit({
        name: form.name,
        category: form.category,
        proficiency: Number(form.proficiency),
        targetProficiency: Number(
          form.targetProficiency
        ),
        description: form.description,
      });
    } catch (error) {
      setError(
        error.message || "Unable to save skill"
      );
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5"
    >
      <Input
        label="Skill Name"
        placeholder="e.g. Python, React, SQL"
        value={form.name}
        onChange={(event) =>
          updateField("name", event.target.value)
        }
        maxLength={100}
        required
        disabled={saving}
      />

      <Select
        label="Category"
        options={skillCategories}
        value={form.category}
        onChange={(event) =>
          updateField("category", event.target.value)
        }
        disabled={saving}
      />

      <div>
        <div className="flex justify-between items-center mb-3">

          <label
            htmlFor="current-proficiency"
            className="text-sm font-medium"
          >
            Current Proficiency
          </label>

          <span className="font-semibold text-primary">
            {form.proficiency}%
          </span>

        </div>

        <input
          id="current-proficiency"
          type="range"
          min="0"
          max="100"
          step="1"
          value={form.proficiency}
          disabled={saving}
          onChange={(event) =>
            updateField(
              "proficiency",
              Number(event.target.value)
            )
          }
          className="w-full accent-primary"
        />

        <p className="text-xs text-text-secondary capitalize mt-2">
          Level: {getSkillLevel(form.proficiency)}
        </p>
      </div>

      <div>
        <div className="flex justify-between items-center mb-3">

          <label
            htmlFor="target-proficiency"
            className="text-sm font-medium"
          >
            Target Proficiency
          </label>

          <span className="font-semibold text-primary">
            {form.targetProficiency}%
          </span>

        </div>

        <input
          id="target-proficiency"
          type="range"
          min="1"
          max="100"
          step="1"
          value={form.targetProficiency}
          disabled={saving}
          onChange={(event) =>
            updateField(
              "targetProficiency",
              Number(event.target.value)
            )
          }
          className="w-full accent-primary"
        />
      </div>

      <div className="bg-background rounded-lg p-3">

        <p className="text-xs text-text-secondary">
          Remaining Skill Gap
        </p>

        <p className="text-xl font-bold text-primary mt-1">
          {Math.max(
            0,
            form.targetProficiency - form.proficiency
          )}%
        </p>

      </div>

      <div>
        <label
          htmlFor="skill-description"
          className="block text-sm font-medium mb-2"
        >
          Learning Notes
        </label>

        <textarea
          id="skill-description"
          rows={3}
          value={form.description}
          disabled={saving}
          placeholder="What are you learning? What should you improve?"
          onChange={(event) =>
            updateField(
              "description",
              event.target.value
            )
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
            : skill
            ? "Update Skill"
            : "Add Skill"}
        </Button>

      </div>
    </form>
  );
}

export default SkillForm;
