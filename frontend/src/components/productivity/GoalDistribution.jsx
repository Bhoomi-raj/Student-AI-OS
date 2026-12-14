
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { ChartPie } from "lucide-react";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";
import ProgressBar from "../ui/ProgressBar";
import EmptyState from "../ui/EmptyState";

function GoalDistribution({ statistics }) {
  const chartData = [
    {
      name: "Active",
      value: statistics.active,
      color: "#2563EB",
    },
    {
      name: "Completed",
      value: statistics.completed,
      color: "#059669",
    },
    {
      name: "Overdue",
      value: statistics.overdue,
      color: "#DC2626",
    },
  ];

  return (
    <Card>

      <SectionHeader
        title="Goal Performance"
        subtitle="Overall progress and completion"
        icon={ChartPie}
      />

      {statistics.total === 0 ? (

        <EmptyState
          icon={ChartPie}
          title="No goal data"
          description="Create your first goal to see your performance."
        />

      ) : (

        <>

          <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-4">

            <div className="relative h-52 min-w-0">

              <ResponsiveContainer width="100%" height="100%">

                <PieChart>

                  <Pie
                    data={chartData.filter(
                      (item) => item.value > 0
                    )}
                    dataKey="value"
                    nameKey="name"
                    innerRadius="65%"
                    outerRadius="85%"
                    stroke="none"
                  >

                    {chartData
                      .filter((item) => item.value > 0)
                      .map((item) => (
                        <Cell
                          key={item.name}
                          fill={item.color}
                        />
                      ))}

                  </Pie>

                  <Tooltip />

                </PieChart>

              </ResponsiveContainer>

              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">

                <p className="text-2xl font-bold">
                  {Math.round(statistics.completionRate)}%
                </p>

                <p className="text-xs text-text-secondary">
                  Completion Rate
                </p>

              </div>

            </div>

            <div className="space-y-4">

              {chartData.map((item) => (

                <div
                  key={item.name}
                  className="flex items-center gap-2 text-sm"
                >

                  <span
                    className="w-3 h-3 rounded-full"
                    style={{
                      backgroundColor: item.color,
                    }}
                  />

                  <span className="flex-1">
                    {item.name}
                  </span>

                  <span className="font-semibold">
                    {item.value}
                  </span>

                </div>

              ))}

            </div>

          </div>

          <div className="border-t border-border pt-4 space-y-3">

            <div className="flex justify-between text-sm">

              <span className="text-text-secondary">
                Average Goal Progress
              </span>

              <span className="font-semibold">
                {statistics.averageProgress.toFixed(1)}%
              </span>

            </div>

            <ProgressBar
              value={statistics.averageProgress}
            />

          </div>

        </>

      )}

    </Card>
  );
}

export default GoalDistribution;
