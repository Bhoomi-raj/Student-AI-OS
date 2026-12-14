import { useState } from "react";

import Input from "../ui/Input";
import Button from "../ui/Button";

import {
  calculateRequiredSGPA,
} from "../../utils/academicAIUtils";

export default function CGPAAdvisor({
  currentCGPA,
}) {
  const [form, setForm] = useState({
    currentCGPA: currentCGPA ?? "",
    completedCredits: "",
    upcomingCredits: "",
    targetCGPA: "",
  });

  const [result, setResult] = useState(null);

  const [error, setError] = useState("");

  function updateField(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setResult(null);
    setError("");
  }

  function handleSubmit(event) {
    event.preventDefault();

    const calculation =
      calculateRequiredSGPA(form);

    if (!calculation) {
      setError("Please enter valid CGPA and credit values.");
      setResult(null);
      return;
    }

    setError("");
    setResult(calculation);
  }

  return (
    <section className="space-y-4">
      <h3 className="font-semibold">
        CGPA Target Calculator
      </h3>

      <form
        onSubmit={handleSubmit}
        className="space-y-4"
      >
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Current CGPA"
            type="number"
            min="0"
            max="10"
            step="0.01"
            required
            value={form.currentCGPA}
            onChange={(event) =>
              updateField(
                "currentCGPA",
                event.target.value
              )
            }
          />

          <Input
            label="Target CGPA"
            type="number"
            min="0"
            max="10"
            step="0.01"
            required
            value={form.targetCGPA}
            onChange={(event) =>
              updateField(
                "targetCGPA",
                event.target.value
              )
            }
          />

          <Input
            label="Completed Credits"
            type="number"
            min="0"
            step="1"
            required
            value={form.completedCredits}
            onChange={(event) =>
              updateField(
                "completedCredits",
                event.target.value
              )
            }
          />

          <Input
            label="Upcoming Credits"
            type="number"
            min="1"
            step="1"
            required
            value={form.upcomingCredits}
            onChange={(event) =>
              updateField(
                "upcomingCredits",
                event.target.value
              )
            }
          />
        </div>

        <Button type="submit" className="w-full">
          Calculate Required SGPA
        </Button>
      </form>

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      {result && (
        <div className="space-y-3 rounded-xl border border-border bg-background p-4">
          <p className="text-sm text-text-secondary">
            Required next semester SGPA
          </p>

          <p className="text-3xl font-bold text-primary">
            {result.requiredSGPA.toFixed(2)}
          </p>

          <p
            className={`text-sm ${
              result.achievable
                ? "text-success"
                : "text-danger"
            }`}
          >
            {result.achievable
              ? "Your target is mathematically achievable."
              : "Your target cannot be achieved in one semester."}
          </p>

          <p className="text-sm text-text-secondary">
            Maximum possible CGPA:{" "}
            {result.maximumCGPA.toFixed(2)}
          </p>
        </div>
      )}
    </section>
  );
}