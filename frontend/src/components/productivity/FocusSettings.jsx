
import { useState } from "react";
import { Save } from "lucide-react";

import Input from "../ui/Input";
import Button from "../ui/Button";

import {
  validateFocusSettings,
} from "../../utils/focusUtils";

function FocusSettings({
  settings,
  onSave,
  onCancel,
}) {
  const [form, setForm] = useState({
    ...settings,
  });

  const [error, setError] = useState("");

  const fields = [
    {
      name: "focusDuration",
      label: "Focus Duration (minutes)",
      min: 1,
      max: 120,
    },
    {
      name: "shortBreakDuration",
      label: "Short Break (minutes)",
      min: 1,
      max: 30,
    },
    {
      name: "longBreakDuration",
      label: "Long Break (minutes)",
      min: 1,
      max: 60,
    },
    {
      name: "sessionsBeforeLongBreak",
      label: "Sessions Before Long Break",
      min: 1,
      max: 10,
    },
  ];

  function handleSubmit(event) {
    event.preventDefault();

    setError("");

    try {
      validateFocusSettings(form);

      onSave(form);
    } catch (error) {
      setError(error.message);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4"
    >

      {fields.map((field) => (

        <Input
          key={field.name}
          label={field.label}
          type="number"
          required
          min={field.min}
          max={field.max}
          step={1}
          value={form[field.name]}
          onChange={(event) =>
            setForm((previous) => ({
              ...previous,

              [field.name]: event.target.value,
            }))
          }
        />

      ))}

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
        >
          Save Settings
        </Button>

      </div>

    </form>
  );
}

export default FocusSettings;
