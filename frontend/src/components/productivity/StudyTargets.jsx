
import {
  Target,
  Settings2,
} from "lucide-react";

import Card from "../ui/Card";
import Button from "../ui/Button";
import ProgressBar from "../ui/ProgressBar";

import {
  formatStudyDuration,
} from "../../utils/productivityUtils";

function StudyTargets({
  statistics,
  settings,
  onEdit,
  saving = false,
}) {
  const targets = [
    {
      label: "Daily Study Target",
      current: statistics.todayMinutes,
      target: settings.dailyStudyGoal,
    },
    {
      label: "Weekly Study Target",
      current: statistics.weeklyMinutes,
      target: settings.weeklyStudyGoal,
    },
  ];

  return (
    <Card>

      <div className="flex items-center justify-between gap-3 mb-5">

        <div className="flex items-center gap-2">

          <Target
            size={20}
            className="text-primary"
          />

          <h3 className="font-semibold">
            Study Targets
          </h3>

        </div>

        <Button
          variant="outline"
          size="sm"
          icon={Settings2}
          disabled={saving}
          onClick={onEdit}
        >
          Edit Targets
        </Button>

      </div>

      <div className="space-y-6">

        {targets.map((item) => {
          const progress = item.target > 0
            ? item.current / item.target * 100
            : 0;

          const remaining = Math.max(
            0,
            item.target - item.current
          );

          return (
            <div key={item.label}>

              <div className="flex justify-between gap-3 mb-2">

                <p className="text-sm font-medium">
                  {item.label}
                </p>

                <p className="text-sm font-medium text-primary">
                  {Math.round(progress)}%
                </p>

              </div>

              <ProgressBar
                value={Math.min(100, progress)}
                variant={
                  progress >= 100
                    ? "success"
                    : "primary"
                }
              />

              <div className="flex flex-wrap justify-between gap-2 mt-2 text-xs text-text-secondary">

                <span>

                  {formatStudyDuration(item.current)}
                  {" / "}
                  {formatStudyDuration(item.target)}

                </span>

                <span>

                  {remaining === 0
                    ? "Target achieved"
                    : `${formatStudyDuration(remaining)} remaining`}

                </span>

              </div>

            </div>
          );
        })}

      </div>

    </Card>
  );
}

export default StudyTargets;
