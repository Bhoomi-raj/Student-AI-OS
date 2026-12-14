
import { Link } from "react-router-dom";

import {
  Lightbulb,
  ChevronRight,
  CircleAlert,
  Target,
} from "lucide-react";

import Card from "../ui/Card";
import Badge from "../ui/Badge";
import SectionHeader from "../ui/SectionHeader";

function CareerRecommendations({
  recommendations = [],
}) {
  return (
    <Card>

      <SectionHeader
        title="Career Recommendations"
        subtitle="Recommended actions based on your preparation data"
        icon={Lightbulb}
      />

      <div className="space-y-3 mt-5">

        {recommendations.map((item) => {
          const Icon =
            item.priority === "high"
              ? CircleAlert
              : Target;

          return (
            <Link
              key={item.id}
              to={item.path}
              className="flex items-start gap-3 border border-border rounded-xl p-4 hover:border-primary hover:bg-background transition-colors"
            >

              <div className={`p-2 rounded-lg ${
                item.priority === "high"
                  ? "bg-warning-light text-warning"
                  : "bg-primary-light text-primary"
              }`}>

                <Icon size={20} />

              </div>

              <div className="flex-1 min-w-0">

                <div className="flex flex-wrap items-center gap-2">

                  <h4 className="text-sm font-semibold">
                    {item.title}
                  </h4>

                  <Badge
                    variant={
                      item.priority === "high"
                        ? "warning"
                        : "neutral"
                    }
                  >
                    {item.priority}
                  </Badge>

                </div>

                <p className="text-sm text-text-secondary mt-1">
                  {item.description}
                </p>

              </div>

              <ChevronRight
                size={18}
                className="text-text-muted shrink-0"
              />

            </Link>
          );
        })}

        {!recommendations.length && (
          <p className="text-sm text-text-secondary">
            No additional recommendations based on your current data.
          </p>
        )}

      </div>

    </Card>
  );
}

export default CareerRecommendations;
