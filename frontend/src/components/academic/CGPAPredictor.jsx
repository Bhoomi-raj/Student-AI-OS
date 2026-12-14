
import { useState } from "react";
import { Target } from "lucide-react";

import Card from "../ui/Card";
import Input from "../ui/Input";
import ProgressBar from "../ui/ProgressBar";

import {
  calculateRequiredSGPA,
} from "../../utils/marksUtils";

function CGPAPredictor({
  cgpa,
  completedCredits = 0,
}) {
  const [targetCGPA, setTargetCGPA] = useState(9);

  const [remainingCredits, setRemainingCredits] =
    useState(100);

  const requiredSGPA =
    cgpa == null ||
    targetCGPA === "" ||
    remainingCredits === ""
      ? null
      : calculateRequiredSGPA(
          cgpa,
          completedCredits,
          Number(targetCGPA),
          Number(remainingCredits)
        );

  const achievable =
    requiredSGPA !== null &&
    requiredSGPA <= 10;

  const displaySGPA =
    requiredSGPA === null
      ? null
      : Math.ceil(
          Math.max(0, requiredSGPA) * 100 - 1e-8
        ) / 100;

  const maximumCGPA =
    cgpa != null && Number(remainingCredits) > 0
      ? (
          cgpa * completedCredits +
          10 * Number(remainingCredits)
        ) /
        (completedCredits + Number(remainingCredits))
      : null;

  return (
    <Card className="space-y-5">

      <div className="flex items-center gap-3">

        <div className="p-3 rounded-xl bg-primary-light text-primary">
          <Target size={23} />
        </div>

        <div>
          <h3 className="font-semibold">
            CGPA Goal Predictor
          </h3>

          <p className="text-xs text-text-secondary">
            Calculate your required future performance
          </p>
        </div>

      </div>

      <div className="grid grid-cols-2 gap-3">

        <div className="bg-background rounded-lg p-3">

          <p className="text-xs text-text-secondary">
            Current CGPA
          </p>

          <p className="text-2xl font-bold">
            {cgpa == null ? "N/A" : cgpa.toFixed(2)}
          </p>

        </div>

        <div className="bg-background rounded-lg p-3">

          <p className="text-xs text-text-secondary">
            Completed Credits
          </p>

          <p className="text-2xl font-bold">
            {completedCredits}
          </p>

        </div>

      </div>

      <div className="grid grid-cols-2 gap-3">

        <Input
          label="Target CGPA"
          type="number"
          min="0"
          max="10"
          step="0.01"
          value={targetCGPA}
          onChange={(event) =>
            setTargetCGPA(event.target.value)
          }
        />

        <Input
          label="Remaining Credits"
          type="number"
          min="1"
          step="1"
          value={remainingCredits}
          onChange={(event) =>
            setRemainingCredits(event.target.value)
          }
        />

      </div>

      {requiredSGPA !== null ? (

        <div className="bg-sidebar text-white rounded-xl p-5 space-y-3">

          <p className="text-sm text-slate-300">
            Required Average Future SGPA
          </p>

          <p className={`text-4xl font-bold ${
            achievable
              ? "text-blue-300"
              : "text-red-400"
          }`}>
            {displaySGPA.toFixed(2)}
          </p>

          <ProgressBar
            value={Math.max(0, requiredSGPA)}
            max={10}
            variant={achievable ? "primary" : "danger"}
          />

          <p className="text-sm text-slate-300">
            {achievable
              ? requiredSGPA <= 0
                ? "Your target is mathematically secured."
                : "Your target is mathematically achievable."
              : "Your target exceeds the maximum possible CGPA."}
          </p>

          {maximumCGPA !== null && (
            <p className="text-xs text-slate-400">
              Maximum achievable CGPA:{" "}
              {maximumCGPA.toFixed(2)}
            </p>
          )}

        </div>

      ) : (

        <p className="text-sm text-text-secondary">
          Enter valid values to calculate your target.
        </p>

      )}

    </Card>
  );
}

export default CGPAPredictor;
