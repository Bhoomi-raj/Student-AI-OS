
import { useState } from "react";
import { Check, Save } from "lucide-react";

import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";

import {
  subjectTypes,
  subjectColors,
  initialSubjectForm,
} from "../../constants/subjectOptions";

function SubjectForm({
  subject,
  onSubmit,
  onCancel,
  saving = false,
}) {
  const [form, setForm] = useState(
    subject
      ? {
          name: subject.name,
          code: subject.code,
          faculty: subject.faculty,
          credits: subject.credits,
          type: subject.type,
          color: subject.color,
        }
      : { ...initialSubjectForm }
  );

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");

  function handleChange(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: undefined,
    }));
  }

  function validate() {
    const newErrors = {};

    if (!form.name.trim()) {
      newErrors.name = "Subject name is required";
    }

    if (!form.code.trim()) {
      newErrors.code = "Subject code is required";
    }

    if (!form.faculty.trim()) {
      newErrors.faculty = "Faculty name is required";
    }

    const credits = Number(form.credits);

    if (
      form.credits === "" ||
      !Number.isInteger(credits) ||
      credits < 1 ||
      credits > 10
    ) {
      newErrors.credits =
        "Credits must be an integer between 1 and 10";
    }

    if (!subjectTypes.some((item) => item.value === form.type)) {
      newErrors.type = "Select a valid subject type";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (saving || !validate()) return;

    try {
      setSubmitError("");

      await onSubmit({
        ...form,
        name: form.name.trim(),
        code: form.code.trim().toUpperCase(),
        faculty: form.faculty.trim(),
        credits: Number(form.credits),
      });
    } catch (error) {
      setSubmitError(
        error.message || "Unable to save subject"
      );
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5"
    >

      <fieldset
        disabled={saving}
        className="space-y-5 disabled:opacity-70"
      >

        <Input
          label="Subject Name"
          placeholder="e.g. Data Structures"
          value={form.name}
          required
          error={errors.name}
          onChange={(event) =>
            handleChange("name", event.target.value)
          }
        />

        <div className="grid grid-cols-2 gap-4">

          <Input
            label="Subject Code"
            placeholder="CS401"
            value={form.code}
            required
            error={errors.code}
            onChange={(event) =>
              handleChange("code", event.target.value)
            }
          />

          <Input
            label="Credits"
            type="number"
            min="1"
            max="10"
            value={form.credits}
            required
            error={errors.credits}
            onChange={(event) =>
              handleChange("credits", event.target.value)
            }
          />

        </div>

        <Input
          label="Faculty Name"
          placeholder="e.g. Prof. Sharma"
          value={form.faculty}
          required
          error={errors.faculty}
          onChange={(event) =>
            handleChange("faculty", event.target.value)
          }
        />

        <Select
          label="Subject Type"
          options={subjectTypes}
          value={form.type}
          error={errors.type}
          onChange={(event) =>
            handleChange("type", event.target.value)
          }
        />

        <div>

          <p className="text-sm font-medium mb-3">
            Subject Color
          </p>

          <div className="flex flex-wrap gap-3">

            {subjectColors.map((color) => (
              <button
                key={color}
                type="button"
                aria-label={`Select color ${color}`}
                aria-pressed={form.color === color}
                onClick={() => handleChange("color", color)}
                style={{ backgroundColor: color }}
                className="w-8 h-8 rounded-full
                  flex items-center justify-center
                  hover:scale-110 transition-transform"
              >

                {form.color === color && (
                  <Check size={17} className="text-white" />
                )}

              </button>
            ))}

          </div>

        </div>

      </fieldset>

      {submitError && (
        <p role="alert" className="text-sm text-danger">
          {submitError}
        </p>
      )}

      <div className="flex justify-end gap-3
        border-t border-border pt-5">

        <Button
          variant="outline"
          onClick={onCancel}
          disabled={saving}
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
            : subject
            ? "Save Changes"
            : "Add Subject"}
        </Button>

      </div>

    </form>
  );
}

export default SubjectForm;
