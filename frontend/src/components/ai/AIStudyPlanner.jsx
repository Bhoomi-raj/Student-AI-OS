
import { useState } from "react";

import {
  CalendarDays,
  Clock,
  BookOpen,
  Coffee,
  Sparkles,
  Copy,
  AlertCircle,
} from "lucide-react";

import useAI from "../../hooks/useAI";

import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";
import Badge from "../ui/Badge";

import {
  generateAIStudyPlan,
} from "../../services/aiPlannerService";

import {
  formatDuration,
} from "../../utils/aiPlannerUtils";

const blockOptions = [25, 30, 45, 50, 60, 90].map(
  (value) => ({
    label: `${value} minutes`,
    value: String(value),
  })
);

const breakOptions = [5, 10, 15, 20].map(
  (value) => ({
    label: `${value} minutes`,
    value: String(value),
  })
);

const typeVariants = {
  exam: "danger",
  revision: "primary",
  assignment: "warning",
  task: "info",
  break: "success",
};

export default function AIStudyPlanner() {
  const {
    contextSettings,
    refreshStudentContext,
    generating,
  } = useAI();

  const [settings, setSettings] = useState({
    hours: 4,
    startTime: "09:00",
    blockDuration: "50",
    breakDuration: "10",
  });

  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  function updateField(field, value) {
    setSettings((previous) => ({
      ...previous,
      [field]: value,
    }));

    setPlan(null);
    setError("");
    setCopied(false);
  }

  async function handleGenerate(event) {
    event.preventDefault();

    if (loading || generating) return;

    setError("");
    setPlan(null);
    setCopied(false);

    if (!contextSettings?.enabled) {
      setError("Student Context is disabled.");
      return;
    }

    setLoading(true);

    try {
      const latestContext =
        await refreshStudentContext();

      const relevantContext = {
        academic: contextSettings.academic
          ? latestContext?.academic
          : null,

        productivity: contextSettings.productivity
          ? latestContext?.productivity
          : null,
      };

      const result = generateAIStudyPlan(
        relevantContext,
        settings
      );

      setPlan(result);
    } catch (requestError) {
      setError(
        requestError.message ||
          "Unable to generate study plan."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    if (!plan) return;

    const content = plan.blocks
      .map(
        (block) =>
          `${block.startTime} - ${block.endTime}: ${block.title}`
      )
      .join("\n");

    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
    } catch {
      setError("Unable to copy study plan.");
    }
  }

  return (
    <div className="space-y-5">
      <div className="rounded-xl bg-gradient-to-r from-slate-900 to-blue-700 p-5 text-white">
        <CalendarDays size={28} />

        <h3 className="mt-3 text-lg font-bold">
          AI Study Planner
        </h3>

        <p className="mt-1 text-sm text-blue-100">
          Generate a personalized schedule using your
          academic and productivity records.
        </p>
      </div>

      <form
        onSubmit={handleGenerate}
        className="space-y-4"
      >
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Available Hours"
            type="number"
            min="1"
            max="12"
            step="0.5"
            required
            disabled={loading}
            value={settings.hours}
            onChange={(event) =>
              updateField("hours", event.target.value)
            }
          />

          <Input
            label="Start Time"
            type="time"
            required
            disabled={loading}
            value={settings.startTime}
            onChange={(event) =>
              updateField("startTime", event.target.value)
            }
          />

          <Select
            label="Study Block"
            options={blockOptions}
            disabled={loading}
            value={settings.blockDuration}
            onChange={(event) =>
              updateField(
                "blockDuration",
                event.target.value
              )
            }
          />

          <Select
            label="Break Duration"
            options={breakOptions}
            disabled={loading}
            value={settings.breakDuration}
            onChange={(event) =>
              updateField(
                "breakDuration",
                event.target.value
              )
            }
          />
        </div>

        <Button
          type="submit"
          icon={Sparkles}
          className="w-full"
          disabled={loading || generating}
        >
          {loading
            ? "Generating Study Plan..."
            : "Generate AI Study Plan"}
        </Button>
      </form>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg bg-danger-light p-3 text-sm text-danger"
        >
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {plan && (
        <>
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl bg-primary-light p-3">
              <Clock size={18} className="text-primary" />

              <p className="mt-2 text-xs text-text-secondary">
                Total Time
              </p>

              <p className="font-bold text-primary">
                {formatDuration(plan.totalMinutes)}
              </p>
            </div>

            <div className="rounded-xl bg-success-light p-3">
              <BookOpen size={18} className="text-success" />

              <p className="mt-2 text-xs text-text-secondary">
                Study Time
              </p>

              <p className="font-bold text-success">
                {formatDuration(plan.studyMinutes)}
              </p>
            </div>

            <div className="rounded-xl bg-warning-light p-3">
              <Coffee size={18} className="text-warning" />

              <p className="mt-2 text-xs text-text-secondary">
                Break Time
              </p>

              <p className="font-bold text-warning">
                {formatDuration(plan.breakMinutes)}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <h3 className="font-semibold">
              Your Study Schedule
            </h3>

            <Button
              variant="outline"
              size="sm"
              icon={Copy}
              onClick={handleCopy}
            >
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>

          <div className="space-y-2">
            {plan.blocks.map((block) => (
              <div
                key={block.id}
                className={`flex items-center gap-3 rounded-xl border p-3 ${
                  block.type === "break"
                    ? "border-success/20 bg-success-light"
                    : "border-border bg-surface"
                }`}
              >
                <div className="rounded-lg bg-background p-2">
                  {block.type === "break" ? (
                    <Coffee
                      size={20}
                      className="text-success"
                    />
                  ) : (
                    <BookOpen
                      size={20}
                      className="text-primary"
                    />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs text-text-secondary">
                    {block.startTime} - {block.endTime}
                  </p>

                  <p className="mt-1 text-sm font-semibold">
                    {block.title}
                  </p>

                  <p className="text-xs text-text-muted">
                    {block.duration} minutes
                  </p>
                </div>

                <Badge
                  variant={
                    typeVariants[block.type] || "neutral"
                  }
                >
                  {block.type}
                </Badge>
              </div>
            ))}
          </div>

          {plan.unscheduledActivities.length > 0 && (
            <div className="space-y-2 rounded-xl bg-warning-light p-4">
              <h4 className="text-sm font-semibold text-warning">
                Remaining Activities
              </h4>

              {plan.unscheduledActivities.map(
                (activity, index) => (
                  <p
                    key={`${activity.title}-${index}`}
                    className="text-sm text-text-secondary"
                  >
                    {activity.title}:{" "}
                    {activity.remainingMinutes} minutes
                  </p>
                )
              )}
            </div>
          )}
        </>
      )}

      <p className="text-xs text-text-muted">
        Generated using rule-based prioritization.
        Review the schedule against your existing commitments.
      </p>
    </div>
  );
}
