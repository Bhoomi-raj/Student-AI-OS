
import { useState } from "react";

import {
  TriangleAlert,
  CircleCheck,
} from "lucide-react";

import Input from "../ui/Input";
import Button from "../ui/Button";

function SemesterFinalizeForm({
  semester,
  onSubmit,
  onCancel,
  saving = false,
}) {
  const [sgpa, setSgpa] = useState(
    semester?.sgpa ?? ""
  );

  const [confirmed, setConfirmed] =
    useState(false);

  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    if (saving) return;

    const value = Number(sgpa);

    if (
      String(sgpa).trim() === "" ||
      !Number.isFinite(value) ||
      value < 0 ||
      value > 10
    ) {
      setError(
        "Enter a valid SGPA between 0 and 10"
      );
      return;
    }

    if (!confirmed) {
      setError("Please confirm semester completion");
      return;
    }

    try {
      await onSubmit(value);
    } catch (error) {
      setError(error.message);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5"
    >

      <div className="bg-warning-light rounded-lg p-4">

        <div className="flex items-center gap-2 text-warning">

          <TriangleAlert size={20} />

          <h3 className="font-semibold">
            Finalize Semester {semester.number}
          </h3>

        </div>

        <p className="text-sm text-text-secondary mt-2">
          This semester will be marked as completed.
          You can then activate your next semester.
          This action cannot be reversed in the
          current prototype.
        </p>

      </div>

      <Input
        label="Official Final SGPA"
        type="number"
        min="0"
        max="10"
        step="0.01"
        required
        disabled={saving}
        placeholder="8.75"
        value={sgpa}
        onChange={(event) =>
          setSgpa(event.target.value)
        }
      />

      <label className="flex items-start gap-3 text-sm">

        <input
          type="checkbox"
          checked={confirmed}
          disabled={saving}
          onChange={(event) =>
            setConfirmed(event.target.checked)
          }
          className="mt-1 accent-primary"
        />

        <span>
          I confirm that this semester is completed
          and the entered SGPA is correct.
        </span>

      </label>

      {error && (
        <p role="alert" className="text-sm text-danger">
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
          icon={CircleCheck}
          disabled={saving || !confirmed}
        >
          {saving
            ? "Finalizing..."
            : "Finalize Semester"}
        </Button>

      </div>

    </form>
  );
}

export default SemesterFinalizeForm;
