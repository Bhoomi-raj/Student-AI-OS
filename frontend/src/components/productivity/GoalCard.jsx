
import {
  Target,
  CalendarDays,
  Pencil,
  Trash2,
  TrendingUp,
  CircleCheck,
} from "lucide-react";

import Card from "../ui/Card";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import ProgressBar from "../ui/ProgressBar";

import {
  getGoalProgress,
  getGoalStatus,
  getGoalDeadlineLabel,
} from "../../utils/goalUtils";

import {
  goalCategories,
  goalPeriods,
  goalCategoryColors,
} from "../../constants/goalOptions";

import {
  formatAttendanceDate,
} from "../../utils/attendanceUtils";

function GoalCard({
  goal,
  onEdit,
  onDelete,
  onUpdateProgress,
  saving = false,
}) {
  const status = getGoalStatus(goal);
  const progress = getGoalProgress(goal);

  const variant =
    status === "completed"
      ? "success"
      : status === "overdue"
      ? "danger"
      : "primary";

  const category = goalCategories.find(
    (item) => item.value === goal.category
  )?.label || goal.category;

  const period = goalPeriods.find(
    (item) => item.value === goal.period
  )?.label || goal.period;

  const color =
    goalCategoryColors[goal.category] || "#2563EB";

  return (
    <Card className="flex flex-col gap-4 h-full">

      <div className="flex items-center justify-between">

        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center"
          style={{
            backgroundColor: `${color}18`,
            color,
          }}
        >
          <Target size={22} />
        </div>

        <div className="flex items-center gap-1">

          <button
            type="button"
            disabled={saving}
            aria-label={`Edit ${goal.title}`}
            onClick={() => onEdit(goal)}
            className="p-2 text-text-secondary hover:text-primary"
          >
            <Pencil size={16} />
          </button>

          <button
            type="button"
            disabled={saving}
            aria-label={`Delete ${goal.title}`}
            onClick={() => onDelete(goal)}
            className="p-2 text-text-secondary hover:text-danger"
          >
            <Trash2 size={16} />
          </button>

        </div>

      </div>

      <div className="flex-1">

        <h3 className="font-semibold">
          {goal.title}
        </h3>

        <p className="text-sm text-text-secondary mt-2">
          {goal.description || "No description"}
        </p>

        <div className="flex flex-wrap gap-2 mt-3">

          <Badge variant="neutral">
            {category}
          </Badge>

          <Badge variant="neutral">
            {period}
          </Badge>

          <Badge variant={variant} className="capitalize">
            {status}
          </Badge>

        </div>

      </div>

      <div className="space-y-2">

        <div className="flex justify-between text-sm">

          <span className="text-text-secondary">
            Progress
          </span>

          <span className="font-semibold">
            {Math.round(progress)}%
          </span>

        </div>

        <ProgressBar
          value={progress}
          variant={variant}
        />

        <p className="text-xs text-text-secondary">
          {goal.currentValue} / {goal.targetValue} {goal.unit}
        </p>

      </div>

      <div className="border-t border-border pt-4 space-y-3">

        <div className="flex items-center gap-2 text-xs text-text-secondary">

          <CalendarDays size={15} />

          <span>
            {formatAttendanceDate(goal.deadline)}
          </span>

        </div>

        <p className={`text-xs font-medium ${
          status === "overdue"
            ? "text-danger"
            : status === "completed"
            ? "text-success"
            : "text-text-secondary"
        }`}>
          {getGoalDeadlineLabel(goal)}
        </p>

        <Button
          variant="outline"
          icon={
            status === "completed"
              ? CircleCheck
              : TrendingUp
          }
          disabled={saving}
          className="w-full justify-center"
          onClick={() => onUpdateProgress(goal)}
        >
          {status === "completed"
            ? "Review Progress"
            : "Update Progress"}
        </Button>

      </div>

    </Card>
  );
}

export default GoalCard;
