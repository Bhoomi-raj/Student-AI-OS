import { Target } from "lucide-react";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";
import ProgressBar from "../ui/ProgressBar";
import EmptyState from "../ui/EmptyState";

import {
  getGoalProgress,
} from "../../utils/productivityUtils";

function GoalOverview({ goals = [] }) {
  const activeGoals = goals.filter(
    (goal) => goal.status === "active"
  );

  return (
    <Card>

      <SectionHeader
        title="Active Goals"
        subtitle="Track your progress"
        icon={Target}
        actionLabel="View Goals"
        actionPath="/productivity/goals"
      />

      {activeGoals.length === 0 ? (

        <EmptyState
          icon={Target}
          title="No active goals"
          description="Create a goal to start tracking progress."
        />

      ) : (

        <div className="space-y-5 mt-5">

          {activeGoals.slice(0, 4).map((goal) => (

            <div key={goal.id}>

              <div className="flex justify-between gap-3 mb-2">

                <p className="text-sm font-medium">
                  {goal.title}
                </p>

                <p className="text-sm font-medium text-primary">
                  {Math.round(getGoalProgress(goal))}%
                </p>

              </div>

              <ProgressBar
                value={getGoalProgress(goal)}
              />

              <p className="text-xs text-text-secondary mt-2">
                {goal.current} / {goal.target} {goal.unit}
              </p>

            </div>

          ))}

        </div>

      )}

    </Card>
  );
}

export default GoalOverview;