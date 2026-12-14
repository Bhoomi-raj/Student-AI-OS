
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { ChartPie } from "lucide-react";

import Card from "../ui/Card";
import EmptyState from "../ui/EmptyState";
import SectionHeader from "../ui/SectionHeader";

import {
  getStudyDistribution,
} from "../../utils/sessionUtils";

import {
  formatStudyDuration,
} from "../../utils/productivityUtils";

function StudyDistribution({ sessions = [] }) {
  const distribution =
    getStudyDistribution(sessions);

  const totalMinutes = distribution.reduce(
    (sum, item) => sum + item.minutes,
    0
  );

  return (
    <Card className="min-w-0">

      <SectionHeader
        title="Study Distribution"
        subtitle="All-time study duration by category"
        icon={ChartPie}
      />

      {distribution.length === 0 ? (

        <EmptyState
          icon={ChartPie}
          title="No study data"
          description="Log study sessions to view your distribution."
        />

      ) : (

        <>

          <div className="relative h-60 mt-4">

            <ResponsiveContainer
              width="100%"
              height="100%"
            >

              <PieChart>

                <Pie
                  data={distribution}
                  dataKey="minutes"
                  nameKey="name"
                  innerRadius="62%"
                  outerRadius="85%"
                  paddingAngle={2}
                  stroke="none"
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
                    formatStudyDuration(
                      Number(value)
                    )
                  }
                />

              </PieChart>

            </ResponsiveContainer>

            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">

              <p className="text-xl font-bold">

                {formatStudyDuration(totalMinutes)}

              </p>

              <p className="text-xs text-text-secondary">
                Total study time
              </p>

            </div>

          </div>

          <div className="space-y-3 mt-4">

            {distribution.map((item) => (

              <div
                key={item.category}
                className="flex items-center gap-2 text-sm"
              >

                <span
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{
                    backgroundColor: item.color,
                  }}
                />

                <span className="flex-1">
                  {item.name}
                </span>

                <span className="text-text-secondary">

                  {formatStudyDuration(item.minutes)}

                </span>

                <span className="font-medium w-12 text-right">

                  {Math.round(item.percentage)}%

                </span>

              </div>

            ))}

          </div>

        </>

      )}

    </Card>
  );
}

export default StudyDistribution;
