
import { Sparkles } from "lucide-react";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";
import InsightCard from "./InsightCard";

const priorityOrder = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

function AIInsights({ insights = [] }) {
  const sortedInsights = [...insights].sort(
    (a, b) =>
      (priorityOrder[a.priority] ?? 4) -
      (priorityOrder[b.priority] ?? 4)
  );

  return (
    <Card>

      <SectionHeader
        title="AI Insights"
        subtitle="Personalized recommendations for your student journey"
        icon={Sparkles}
        actionLabel="Explore AI Assistant"
        actionPath="/ai"
      />

      {sortedInsights.length === 0 ? (

        <div className="flex flex-col items-center
          justify-center py-12 gap-3">

          <div className="w-14 h-14 rounded-2xl
            bg-primary-light flex items-center
            justify-center">

            <Sparkles
              size={26}
              className="text-primary"
            />

          </div>

          <h3 className="text-sm font-semibold">
            No active recommendations
          </h3>

          <p className="text-xs text-text-secondary text-center">
            Explore the AI Assistant to discover
            personalized recommendations.
          </p>

        </div>

      ) : (

        <div className="space-y-3">

          {sortedInsights.map((insight) => (
            <InsightCard
              key={insight.id}
              insight={insight}
            />
          ))}

        </div>

      )}

      <div className="flex items-center gap-2
        mt-5 pt-4 border-t border-border">

        <Sparkles
          size={14}
          className="text-primary shrink-0"
        />

        <p className="text-xs text-text-muted">
          Recommendations are retrieved from your
          STUDIQ account.
        </p>

      </div>

    </Card>
  );
}

export default AIInsights;
