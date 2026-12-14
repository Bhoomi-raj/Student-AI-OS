import { useState } from "react";
import { Save } from "lucide-react";

import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";

import {
  semesterNumbers,
} from "../../constants/semesterOptions";

import {
  isValidAcademicYear,
  getDefaultAcademicYear,
} from "../../utils/semesterUtils";

function SemesterForm({
  semester,
  semesters = [],
  onSubmit,
  onCancel,
  saving = false,
}) {
  const availableNumbers = semesterNumbers.filter(
    (option) =>
      !semesters.some(
        (item) =>
          Number(item.number) === Number(option.value) &&
          item.id !== semester?.id
      )
  );

  const [form, setForm] = useState({
    number:
      semester?.number ??
      availableNumbers[0]?.value ??
      "",

    academicYear:
      semester?.academicYear ??
      getDefaultAcademicYear(),

    startDate: semester?.startDate ?? "",

    endDate: semester?.endDate ?? "",
  });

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

    const number = Number(form.number);
    const academicYear = form.academicYear.trim();

    if (
      !availableNumbers.some(
        (item) => Number(item.value) === number
      )
    ) {
      setError("Select a valid semester.");
      return;
    }

    if (!isValidAcademicYear(academicYear)) {
      setError(
        "Enter a valid academic year, e.g. 2026-2027."
      );
      return;
    }

    if (!form.startDate || !form.endDate) {
      setError("Start date and end date are required.");
      return;
    }

    if (form.endDate < form.startDate) {
      setError(
        "End date cannot be before the start date."
      );
      return;
    }

    try {
      await onSubmit({
        number,
        academicYear,
        startDate: form.startDate,
        endDate: form.endDate,

        ...(!semester
          ? { status: "upcoming" }
          : {}),
      });
    } catch (error) {
      setError(
        error.message || "Unable to save semester."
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
        <Select
          label="Semester Number"
          options={availableNumbers}
          value={form.number}
          required
          onChange={(event) =>
            updateField(
              "number",
              event.target.value
            )
          }
        />

        <Input
          label="Academic Year"
          required
          placeholder="2026-2027"
          value={form.academicYear}
          onChange={(event) =>
            updateField(
              "academicYear",
              event.target.value
            )
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

          <Input
            label="Start Date"
            type="date"
            required
            value={form.startDate}
            onChange={(event) =>
              updateField(
                "startDate",
                event.target.value
              )
            }
          />

          <Input
            label="End Date"
            type="date"
            required
            min={form.startDate || undefined}
            value={form.endDate}
            onChange={(event) =>
              updateField(
                "endDate",
                event.target.value
              )
            }
          />

        </div>

        {!semester && (
          <div className="bg-primary-light rounded-lg p-3 text-sm text-primary">
            New semesters are created with Upcoming
            status. You can activate them after
            completing your current semester.
          </div>
        )}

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
          type="button"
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
            saving || availableNumbers.length === 0
          }
        >
          {saving
            ? "Saving..."
            : semester
            ? "Save Changes"
            : "Create Semester"}
        </Button>

      </div>
    </form>
  );
}

export default SemesterForm;