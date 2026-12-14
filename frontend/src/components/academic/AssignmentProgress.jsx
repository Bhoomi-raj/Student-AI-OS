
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

import {
  getAssignmentStatistics,
} from "../../utils/assignmentUtils";

function AssignmentProgress({
  assignments = [],
}) {
  const stats =
    getAssignmentStatistics(assignments);

  const chartData = [
    {
      name: "Pending",
      value: stats.pending,
      color: "#D97706",
    },
    {
      name: "In Progress",
      value: stats.inProgress,
      color: "#2563EB",
    },
    {
      name: "Completed",
      value: stats.completed,
      color: "#059669",
    },
  ];

  return (
    <Card>

      <SectionHeader
        title="Assignment Progress"
        subtitle="Semester coursework overview"
        icon={ChartPie}
      />

      {stats.total === 0 ? (

        <EmptyState
          icon={ChartPie}
          title="No assignment data"
          description="Add assignments to track progress."
        />

      ) : (

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">

          <div className="h-48">

            <ResponsiveContainer
              width="100%"
              height="100%"
            >

              <PieChart>

                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={3}
                >

                  {chartData.map((item) => (

                    <Cell
                      key={item.name}
                      fill={item.color}
                    />

                  ))}

                </Pie>

                <Tooltip />

              </PieChart>

            </ResponsiveContainer>

          </div>

          <div className="space-y-4">

            <div>

              <div className="flex justify-between text-sm mb-2">

                <span>Completion Rate</span>

                <span className="font-semibold text-primary">
                  {stats.completionRate}%
                </span>

              </div>

              <ProgressBar
                value={stats.completionRate}
                variant="success"
              />

            </div>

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

                <span className="text-text-secondary">
                  {item.name}
                </span>

                <span className="ml-auto font-semibold">
                  {item.value}
                </span>

              </div>

            ))}

            <div className="bg-primary-light rounded-lg p-3">

              <p className="text-xs text-text-secondary">
                Estimated Remaining Workload
              </p>

              <p className="text-xl font-bold text-primary">
                {stats.remainingHours} hours
              </p>

            </div>

          </div>

        </div>

      )}

    </Card>
  );
}

export default AssignmentProgress;
