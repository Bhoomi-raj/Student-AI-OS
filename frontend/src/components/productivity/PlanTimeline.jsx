
import {
  CalendarDays,
  BookOpen,
  Coffee,
  Clock,
  TriangleAlert,
} from "lucide-react";

import Card from "../ui/Card";
import Badge from "../ui/Badge";
import ProgressBar from "../ui/ProgressBar";
import SectionHeader from "../ui/SectionHeader";
import EmptyState from "../ui/EmptyState";

import {
  getPlanStatistics,
} from "../../utils/plannerUtils";

import {
  formatStudyDuration,
} from "../../utils/productivityUtils";

import {
  formatAttendanceDate,
} from "../../utils/attendanceUtils";

function PlanTimeline({
  plan,
  onToggle,
  saving = false,
}) {
  const stats = getPlanStatistics(plan);

  return (
    <div className="space-y-5">

      <Card>
        <SectionHeader
          title="Study Schedule"
          subtitle={formatAttendanceDate(plan.date)}
          icon={CalendarDays}
        />

        <div className="space-y-2 my-5">
          <div className="flex justify-between text-sm">
            <span className="text-text-secondary">
              Plan Completion
            </span>

            <span className="font-semibold">
              {stats.completionRate}%
            </span>
          </div>

          <ProgressBar
            value={stats.completionRate}
            variant="success"
          />

          <p className="text-xs text-text-secondary">
            {stats.completedBlocks} of{" "}
            {stats.totalBlocks} blocks completed
          </p>
        </div>

        {!plan.blocks.length && (
          <EmptyState
            icon={BookOpen}
            title="No activities to schedule"
            description="Add pending tasks or academic activities."
          />
        )}

        <div className="space-y-3">
          {plan.blocks.map((block) => {
            const isBreak = block.type === "break";

            const Icon = isBreak
              ? Coffee
              : BookOpen;

            return (
              <div
                key={block.id}
                className={`flex items-start gap-3 border rounded-xl p-3 ${
                  isBreak
                    ? "bg-background border-border"
                    : "bg-surface border-border"
                }`}
              >
                <div className="w-20 sm:w-28 shrink-0">
                  <p className="text-xs font-medium">
                    {block.startTime}
                  </p>

                  <p className="text-xs text-text-muted">
                    {block.endTime}
                  </p>
                </div>

                <div
                  className={`rounded-lg p-2 ${
                    isBreak
                      ? "bg-background text-text-muted"
                      : "bg-primary-light text-primary"
                  }`}
                >
                  <Icon size={18} />
                </div>

                <div className="flex-1 min-w-0">
                  <h4
                    className={`text-sm font-semibold break-words ${
                      block.completed
                        ? "line-through text-text-muted"
                        : ""
                    }`}
                  >
                    {block.title}
                  </h4>

                  {!isBreak && (
                    <p className="text-xs text-text-secondary mt-1">
                      {block.reason}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <span className="flex items-center gap-1 text-xs text-text-secondary">
                      <Clock size={12} />

                      {block.durationMinutes} min
                    </span>

                    {!isBreak && (
                      <Badge
                        variant={
                          block.priority === "high"
                            ? "danger"
                            : block.priority === "medium"
                            ? "warning"
                            : "neutral"
                        }
                      >
                        {block.priority}
                      </Badge>
                    )}
                  </div>
                </div>

                {!isBreak && onToggle && (
                  <input
                    type="checkbox"
                    checked={Boolean(block.completed)}
                    disabled={saving}
                    aria-label={`Complete ${block.title}`}
                    className="w-4 h-4 accent-primary mt-1"
                    onChange={(event) =>
                      onToggle(
                        block.id,
                        event.target.checked
                      )
                    }
                  />
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {plan.unscheduled?.length > 0 && (
        <Card>
          <SectionHeader
            title="Unscheduled Activities"
            subtitle="Not enough time in the current plan"
            icon={TriangleAlert}
          />

          <div className="space-y-3 mt-4">
            {plan.unscheduled.map((activity) => (
              <div
                key={activity.id}
                className="flex justify-between items-center gap-3 border-b border-border pb-3"
              >
                <div>
                  <p className="text-sm font-medium">
                    {activity.title}
                  </p>

                  <p className="text-xs text-text-secondary">
                    Priority score: {activity.score}
                  </p>
                </div>

                <Badge variant="warning">
                  {formatStudyDuration(
                    activity.remainingMinutes
                  )}
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

export default PlanTimeline;
