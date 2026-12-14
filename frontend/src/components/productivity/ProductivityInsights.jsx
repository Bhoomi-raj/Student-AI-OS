
import {
  Sparkles,
  CircleCheck,
  TriangleAlert,
  Info,
} from "lucide-react";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";

function ProductivityInsights({ insights = [] }) {
  const styles = {
    success: {
      icon: CircleCheck,
      className: "bg-success-light text-success",
    },

    warning: {
      icon: TriangleAlert,
      className: "bg-warning-light text-warning",
    },

    danger: {
      icon: TriangleAlert,
      className: "bg-danger-light text-danger",
    },

    info: {
      icon: Info,
      className: "bg-primary-light text-primary",
    },
  };

  return (
    <Card>

      <SectionHeader
        title="Productivity Insights"
        subtitle="Recommendations based on your activity"
        icon={Sparkles}
      />

      <div className="space-y-3 mt-4">

        {insights.map((insight) => {
          const style =
            styles[insight.type] || styles.info;

          const Icon = style.icon;

          return (
            <div
              key={insight.id}
              className="flex items-start gap-3 border border-border rounded-xl p-4"
            >

              <div className={`p-2 rounded-lg ${style.className}`}>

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

            </div>
          );
        })}

      </div>

      <p className="text-xs text-text-muted mt-4">
        Insights are generated using rule-based
        analysis of your productivity data.
      </p>

    </Card>
  );
}

export default ProductivityInsights;
