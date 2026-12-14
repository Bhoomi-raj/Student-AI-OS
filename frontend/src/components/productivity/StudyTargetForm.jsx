import { useState } from "react";
import { Save } from "lucide-react";

import Input from "../ui/Input";
import Button from "../ui/Button";

function StudyTargetForm({
  settings,
  onSubmit,
  onCancel,
  saving = false,
}) {
  const [daily, setDaily] = useState(
    settings.dailyStudyGoal / 60
  );

  const [weekly, setWeekly] = useState(
    settings.weeklyStudyGoal / 60
  );

  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");

    try {
      if (
        !Number.isFinite(Number(daily)) ||
        !Number.isFinite(Number(weekly)) ||
        Number(daily) <= 0 ||
        Number(daily) > 24 ||
        Number(weekly) <= 0 ||
        Number(weekly) > 168
      ) {
        throw new Error(
          "Enter valid study targets"
        );
      }

      await onSubmit({
        dailyStudyGoal:
          Math.round(Number(daily) * 60),

        weeklyStudyGoal:
          Math.round(Number(weekly) * 60),
      });
    } catch (error) {
      setError(error.message);
    }
  }

  return (
    <form onSubmit={handleSubmit}>

      <fieldset
        disabled={saving}
        className="space-y-4"
      >

        <Input
          label="Daily Study Target (Hours)"
          type="number"
          min={0.5}
          max={24}
          step="any"
          required
          value={daily}
          onChange={(event) =>
            setDaily(event.target.value)
          }
        />

        <Input
          label="Weekly Study Target (Hours)"
          type="number"
          min={0.5}
          max={168}
          step="any"
          required
          value={weekly}
          onChange={(event) =>
            setWeekly(event.target.value)
          }
        />

        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-3">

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
            {saving ? "Saving..." : "Save Targets"}
          </Button>

        </div>

      </fieldset>

    </form>
  );
}

export default StudyTargetForm;