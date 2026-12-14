
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { FileCheck } from "lucide-react";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";
import EmptyState from "../ui/EmptyState";

function AssignmentAnalytics({ statistics }) {
  const chartData = [
    {
      name: "Completed",
      value: statistics.completed,
      color: "#059669",
    },
    {
      name: "Pending",
      value: statistics.pending,
      color: "#D97706",
    },
    {
      name: "Overdue",
      value: statistics.overdue,
      color: "#DC2626",
    },
  ];

  return (
    <Card className="min-w-0">

      <SectionHeader
        title="Assignment Analytics"
        subtitle="Track your assignment workload"
        icon={FileCheck}
        actionLabel="View All"
        actionPath="/academics/assignments"
      />

      {statistics.total === 0 ? (

        <EmptyState
          icon={FileCheck}
          title="No assignments"
          description="Add assignments to view completion statistics."
        />

      ) : (

        <>

          <div className="relative h-56">

            <ResponsiveContainer width="100%" height="100%">

              <PieChart>

                <Pie
                  data={chartData.filter(
                    (item) => item.value > 0
                  )}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={3}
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
                {statistics.completionRate.toFixed(0)}%
              </p>

              <p className="text-xs text-text-secondary">
                Completed
              </p>

            </div>

          </div>

          <div className="space-y-3">

            {chartData.map((item) => (

              <div
                key={item.name}
                className="flex items-center justify-between text-sm"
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

                <span className="font-semibold">
                  {item.value}
                </span>

              </div>

            ))}

          </div>

        </>

      )}

    </Card>
  );
}

export default AssignmentAnalytics;
