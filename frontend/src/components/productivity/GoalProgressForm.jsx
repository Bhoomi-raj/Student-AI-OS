
import { useState } from "react";
import { Save, CircleCheck } from "lucide-react";

import Input from "../ui/Input";
import Button from "../ui/Button";
import ProgressBar from "../ui/ProgressBar";

function GoalProgressForm({
  goal,
  onSubmit,
  onCancel,
  saving = false,
}) {
  const [value, setValue] = useState(
    goal.currentValue
  );

  const [error, setError] = useState("");

  const current = Number(value);

  const progress = Math.max(
    0,
    Math.min(
      100,
      current / goal.targetValue * 100
    )
  );

  function increment(amount) {
    setValue((previous) =>
      Math.min(
        goal.targetValue,
        Math.max(0, Number(previous) || 0) + amount
      )
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");

    try {
      if (
        value === "" ||
        !Number.isFinite(current) ||
        current < 0 ||
        current > goal.targetValue
      ) {
        throw new Error("Invalid progress value");
      }

      await onSubmit(current);
    } catch (error) {
      setError(error.message);
    }
  }

  return (
    <form onSubmit={handleSubmit}>

      <fieldset disabled={saving} className="space-y-5">

        <h3 className="font-semibold">
          {goal.title}
        </h3>

        <div className="text-center py-3">

          <p className="text-4xl font-bold text-primary">
            {Math.round(progress)}%
          </p>

          <p className="text-sm text-text-secondary mt-2">
            {current} of {goal.targetValue} {goal.unit}
          </p>

        </div>

        <ProgressBar
          value={progress}
          variant={progress >= 100 ? "success" : "primary"}
        />

        <Input
          label={`Completed ${goal.unit}`}
          type="number"
          required
          min={0}
          max={goal.targetValue}
          step="any"
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />

        <div className="grid grid-cols-3 gap-3">

          {[1, 5, 10].map((amount) => (

            <Button
              key={amount}
              variant="outline"
              className="justify-center"
              onClick={() => increment(amount)}
            >
              +{amount}
            </Button>

          ))}

        </div>

        {progress >= 100 ? (

          <div className="flex items-center gap-2 bg-success-light text-success rounded-lg p-3 text-sm">

            <CircleCheck size={18} />

            Goal achieved!

          </div>

        ) : (

          <p className="text-sm text-text-secondary text-center">

            {Math.max(0, goal.targetValue - current)}
            {" "}{goal.unit} remaining

          </p>

        )}

        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-3">

          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>

          <Button type="submit" icon={Save} disabled={saving}>
            {saving ? "Saving..." : "Save Progress"}
          </Button>

        </div>

      </fieldset>

    </form>
  );
}

export default GoalProgressForm;
