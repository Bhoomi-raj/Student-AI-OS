
import {
  Lightbulb,
  CircleAlert,
  CircleCheck,
} from "lucide-react";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";

function InterviewInsights({ insights = [] }) {
  return (
    <Card>

      <SectionHeader
        title="Preparation Insights"
        subtitle="Recommendations based on your practice"
        icon={Lightbulb}
      />

      <div className="space-y-3 mt-5">

        {!insights.length ? (
          <div className="flex items-center gap-3 text-success">

            <CircleCheck size={20} />

            <p className="text-sm">
              No additional recommendations right now.
            </p>

          </div>
        ) : (
          insights.map((insight) => (
            <div
              key={insight.id}
              className="flex items-start gap-3 bg-background rounded-xl p-4"
            >

              {insight.type === "warning" ? (
                <CircleAlert
                  size={20}
                  className="text-warning shrink-0"
                />
              ) : (
                <Lightbulb
                  size={20}
                  className="text-primary shrink-0"
                />
              )}

              <div>

                <h3 className="text-sm font-semibold">
                  {insight.title}
                </h3>

                <p className="text-xs text-text-secondary mt-1 leading-relaxed">
                  {insight.description}
                </p>

              </div>

            </div>
          ))
        )}

      </div>

    </Card>
  );
}

export default InterviewInsights;
