
import { Link } from "react-router-dom";

import {
  Brain,
  TriangleAlert,
  CircleCheck,
  Info,
  ArrowRight,
} from "lucide-react";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";
import EmptyState from "../ui/EmptyState";

const insightStyles = {
  danger: {
    icon: TriangleAlert,
    background: "bg-danger-light",
    color: "text-danger",
  },

  warning: {
    icon: TriangleAlert,
    background: "bg-warning-light",
    color: "text-warning",
  },

  success: {
    icon: CircleCheck,
    background: "bg-success-light",
    color: "text-success",
  },

  info: {
    icon: Info,
    background: "bg-primary-light",
    color: "text-primary",
  },
};

function AcademicInsights({ insights = [] }) {
  return (
    <Card>

      <SectionHeader
        title="Academic Insights"
        subtitle="Recommendations based on your academic records"
        icon={Brain}
      />

      <p className="text-xs text-text-secondary mt-2">
        Generated using rule-based academic analysis.
      </p>

      {insights.length === 0 ? (

        <EmptyState
          icon={Brain}
          title="No insights available"
          description="Continue recording your academic activity."
        />

      ) : (

        <div className="space-y-3 mt-5">

          {insights.map((insight) => {
            const style =
              insightStyles[insight.type];

            const Icon = style.icon;

            return (

              <div
                key={insight.id}
                className="flex items-start gap-3 p-4 border border-border rounded-xl"
              >

                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${style.background} ${style.color}`}
                >
                  <Icon size={21} />
                </div>

                <div className="flex-1 min-w-0">

                  <h3 className="text-sm font-semibold">
                    {insight.title}
                  </h3>

                  <p className="text-sm text-text-secondary mt-1">
                    {insight.description}
                  </p>

                  <Link
                    to={insight.path}
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary mt-3"
                  >
                    View Details
                    <ArrowRight size={13} />
                  </Link>

                </div>

              </div>

            );
          })}

        </div>

      )}

    </Card>
  );
}

export default AcademicInsights;
