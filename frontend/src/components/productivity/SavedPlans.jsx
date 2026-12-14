
import {
  CalendarDays,
  Trash2,
  Eye,
} from "lucide-react";

import Card from "../ui/Card";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import ProgressBar from "../ui/ProgressBar";
import EmptyState from "../ui/EmptyState";
import SectionHeader from "../ui/SectionHeader";

import {
  getPlanStatistics,
} from "../../utils/plannerUtils";

import {
  formatAttendanceDate,
} from "../../utils/attendanceUtils";

import {
  formatStudyDuration,
} from "../../utils/productivityUtils";

function SavedPlans({
  plans = [],
  selectedId,
  onSelect,
  onDelete,
  saving = false,
}) {
  const sortedPlans = [...plans].sort(
    (a, b) => b.date.localeCompare(a.date)
  );

  return (
    <Card>
      <SectionHeader
        title="Saved Study Plans"
        subtitle={`${plans.length} saved plans`}
        icon={CalendarDays}
      />

      {!plans.length ? (
        <EmptyState
          icon={CalendarDays}
          title="No saved plans"
          description="Generate and save your first study plan."
        />
      ) : (
        <div className="space-y-4 mt-4">
          {sortedPlans.map((plan) => {
            const stats = getPlanStatistics(plan);

            return (
              <div
                key={plan.id}
                className={`border rounded-xl p-4 space-y-3 ${
                  selectedId === plan.id
                    ? "border-primary bg-primary-light/20"
                    : "border-border"
                }`}
              >
                <div className="flex justify-between items-center">
                  <h4 className="font-semibold text-sm">
                    {formatAttendanceDate(plan.date)}
                  </h4>

                  <Badge
                    variant={
                      plan.status === "completed"
                        ? "success"
                        : "primary"
                    }
                  >
                    {plan.status}
                  </Badge>
                </div>

                <p className="text-xs text-text-secondary">
                  {stats.totalBlocks} study blocks
                  {" · "}
                  {formatStudyDuration(
                    stats.studyMinutes
                  )}
                </p>

                <ProgressBar
                  value={stats.completionRate}
                  variant="success"
                  showLabel
                />

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    icon={Eye}
                    disabled={saving}
                    onClick={() => onSelect(plan.id)}
                  >
                    View Plan
                  </Button>

                  <Button
                    variant="ghost"
                    size="sm"
                    icon={Trash2}
                    disabled={saving}
                    onClick={() => onDelete(plan)}
                    className="text-danger"
                  >
                    Delete
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}

export default SavedPlans;
    