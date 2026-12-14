
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { Folder } from "lucide-react";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";
import ProgressBar from "../ui/ProgressBar";

function PortfolioAnalytics({
  statistics,
  target = 5,
}) {
  const distribution = [
    {
      name: "Completed",
      value: statistics.completed,
      color: "#059669",
    },
    {
      name: "In Progress",
      value: statistics.inProgress,
      color: "#2563EB",
    },
    {
      name: "Planned",
      value: statistics.planned,
      color: "#94A3B8",
    },
    {
      name: "On Hold",
      value: statistics.onHold,
      color: "#D97706",
    },
  ];

  return (
    <Card>

      <SectionHeader
        title="Project Portfolio"
        subtitle="Project completion and portfolio quality"
        icon={Folder}
        actionLabel="View Projects"
        actionPath="/career/projects"
      />

      <div className="h-56 mt-4">

        {statistics.total > 0 ? (
          <ResponsiveContainer
            width="100%"
            height="100%"
          >

            <PieChart>

              <Pie
                data={distribution}
                dataKey="value"
                nameKey="name"
                innerRadius={55}
                outerRadius={85}
                stroke="none"
              >

                {distribution.map((item) => (
                  <Cell
                    key={item.name}
                    fill={item.color}
                  />
                ))}

              </Pie>

              <Tooltip />

            </PieChart>

          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center text-sm text-text-secondary">
            No projects recorded
          </div>
        )}

      </div>

      <div className="grid grid-cols-2 gap-3">

        {distribution.map((item) => (
          <div
            key={item.name}
            className="flex items-center gap-2 text-sm"
          >

            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{
                backgroundColor: item.color,
              }}
            />

            <span className="flex-1 text-text-secondary">
              {item.name}
            </span>

            <span className="font-semibold">
              {item.value}
            </span>

          </div>
        ))}

      </div>

      <div className="space-y-4 mt-6">

        <div className="space-y-2">

          <div className="flex justify-between text-sm">

            <span>Completed Project Target</span>

            <span className="font-semibold">
              {statistics.completed}/{target}
            </span>

          </div>

          <ProgressBar
            value={statistics.completed}
            max={target > 0 ? target : 1}
            variant="success"
          />

        </div>

        <div className="space-y-2">

          <div className="flex justify-between text-sm">

            <span>Average Project Progress</span>

            <span className="font-semibold">
              {statistics.averageProgress ?? 0}%
            </span>

          </div>

          <ProgressBar
            value={statistics.averageProgress ?? 0}
          />

        </div>

      </div>

    </Card>
  );
}

export default PortfolioAnalytics;
