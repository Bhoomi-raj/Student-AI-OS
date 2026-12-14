
import { Sparkles } from "lucide-react";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";
import InsightCard from "./InsightCard";

const priorityOrder = {
  high: 0,
  medium: 1,
  low: 2,
};

function AIInsights({ insights = [] }) {
  const sortedInsights = [...insights].sort(
    (a, b) =>
      (priorityOrder[a.priority] ?? 3) -
      (priorityOrder[b.priority] ?? 3)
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
            No insights available yet
          </h3>

          <p className="text-xs text-text-secondary text-center">
            Personalized recommendations will appear here
            as you use Student AI OS.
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

      <div className="flex items-center gap-2 mt-5 pt-4 border-t border-border">

        <Sparkles
          size={14}
          className="text-primary"
        />

        <p className="text-xs text-text-muted">
          Preview recommendations based on sample student data.
        </p>

      </div>

    </Card>
  );
}

export default AIInsights;
