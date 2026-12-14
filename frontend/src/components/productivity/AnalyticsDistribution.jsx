
import { ChartPie } from "lucide-react";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";
import EmptyState from "../ui/EmptyState";

import {
  formatStudyDuration,
} from "../../utils/productivityUtils";

function AnalyticsDistribution({
  distribution = [],
}) {
  return (
    <Card>

      <SectionHeader
        title="Study Distribution"
        subtitle="Time spent across different categories"
        icon={ChartPie}
      />

      {!distribution.length ? (
        <EmptyState
          icon={ChartPie}
          title="No study data"
          description="Log study sessions to see your distribution."
        />
      ) : (
        <>
          <div className="h-56 mt-4">

            <ResponsiveContainer width="100%" height="100%">

              <PieChart>

                <Pie
                  data={distribution}
                  dataKey="minutes"
                  nameKey="name"
                  innerRadius="55%"
                  outerRadius="80%"
                  paddingAngle={3}
                >

                  {distribution.map((item) => (
                    <Cell
                      key={item.category}
                      fill={item.color}
                    />
                  ))}

                </Pie>

                <Tooltip
                  formatter={(value) =>
                    formatStudyDuration(value)
                  }
                />

              </PieChart>

            </ResponsiveContainer>

          </div>

          <div className="space-y-3">

            {distribution.map((item) => (

              <div
                key={item.category}
                className="flex items-center justify-between gap-3 text-sm"
              >

                <div className="flex items-center gap-2">

                  <span
                    className="w-3 h-3 rounded-full"
                    style={{
                      backgroundColor: item.color,
                    }}
                  />

                  {item.name}

                </div>

                <div className="text-right">

                  <span className="font-medium">
                    {formatStudyDuration(item.minutes)}
                  </span>

                  <span className="text-text-muted ml-2 text-xs">
                    {item.percentage}%
                  </span>

                </div>

              </div>

            ))}

          </div>
        </>
      )}

    </Card>
  );
}

export default AnalyticsDistribution;
