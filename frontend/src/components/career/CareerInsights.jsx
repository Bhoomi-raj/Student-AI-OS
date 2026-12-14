import {
  Sparkles,
  TriangleAlert,
  Info,
  ArrowRight,
} from "lucide-react";

import { Link } from "react-router-dom";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";
import EmptyState from "../ui/EmptyState";

function CareerInsights({ insights = [] }) {
  return (
    <Card>

      <SectionHeader
        title="Career Recommendations"
        subtitle="Suggestions based on your preparation"
        icon={Sparkles}
      />

      {!insights.length ? (
        <EmptyState
          icon={Sparkles}
          title="No recommendations yet"
          description="Keep updating your career progress."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">

          {insights.map((insight) => {
            const warning = insight.type === "warning";

            const Icon = warning
              ? TriangleAlert
              : Info;

            return (
              <Link
                key={insight.id}
                to={insight.path}
                className="flex items-start gap-3 border border-border rounded-xl p-4 hover:border-primary transition-colors"
              >

                <div className={`p-2 rounded-lg ${
                  warning
                    ? "bg-warning-light text-warning"
                    : "bg-primary-light text-primary"
                }`}>
                  <Icon size={18} />
                </div>

                <div className="flex-1">

                  <h4 className="font-semibold text-sm">
                    {insight.title}
                  </h4>

                  <p className="text-sm text-text-secondary mt-1">
                    {insight.description}
                  </p>

                </div>

                <ArrowRight
                  size={16}
                  className="text-text-muted shrink-0"
                />

              </Link>
            );
          })}

        </div>
      )}

    </Card>
  );
}

export default CareerInsights;