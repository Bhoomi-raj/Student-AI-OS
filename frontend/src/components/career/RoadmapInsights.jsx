
import {
  Lightbulb,
  CircleAlert,
  CircleCheck,
} from "lucide-react";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";

function RoadmapInsights({ insights = [] }) {
  return (
    <Card>

      <SectionHeader
        title="Roadmap Insights"
        subtitle="Recommended next actions"
        icon={Lightbulb}
      />

      <div className="space-y-3 mt-5">

        {insights.map((insight) => {
          const Icon =
            insight.type === "warning"
              ? CircleAlert
              : insight.type === "success"
              ? CircleCheck
              : Lightbulb;

          const color =
            insight.type === "warning"
              ? "text-warning"
              : insight.type === "success"
              ? "text-success"
              : "text-primary";

          return (
            <div
              key={insight.id}
              className="flex items-start gap-3 bg-background rounded-xl p-4"
            >

              <Icon
                size={20}
                className={`${color} shrink-0`}
              />

              <div>

                <h4 className="text-sm font-semibold">
                  {insight.title}
                </h4>

                <p className="text-xs text-text-secondary mt-1 leading-relaxed">
                  {insight.description}
                </p>

              </div>

            </div>
          );
        })}

        {!insights.length && (
          <p className="text-sm text-text-secondary">
            No additional recommendations.
          </p>
        )}

      </div>

    </Card>
  );
}

export default RoadmapInsights;
