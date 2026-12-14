
import { Code2 } from "lucide-react";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";
import ProgressBar from "../ui/ProgressBar";

function DSAOverview({ statistics, target }) {
  const distribution = [
    {
      name: "Easy",
      value: statistics.easy,
      color: "#059669",
    },
    {
      name: "Medium",
      value: statistics.medium,
      color: "#D97706",
    },
    {
      name: "Hard",
      value: statistics.hard,
      color: "#DC2626",
    },
  ];

  return (
    <Card>

      <SectionHeader
        title="DSA Progress"
        subtitle="Problem-solving performance"
        icon={Code2}
        actionLabel="View tracker"
        actionPath="/career/dsa"
      />

      <div className="relative h-52 mt-4">

        <ResponsiveContainer width="100%" height="100%">

          <PieChart>

            <Pie
              data={
                statistics.total > 0
                  ? distribution
                  : [{ name: "No data", value: 1, color: "#E2E8F0" }]
              }
              dataKey="value"
              nameKey="name"
              innerRadius="62%"
              outerRadius="85%"
              paddingAngle={3}
            >

              {(statistics.total > 0
                ? distribution
                : [{ name: "No data", color: "#E2E8F0" }]
              ).map((item) => (
                <Cell
                  key={item.name}
                  fill={item.color}
                />
              ))}

            </Pie>

            {statistics.total > 0 && <Tooltip />}

          </PieChart>

        </ResponsiveContainer>

        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">

          <span className="text-3xl font-bold">
            {statistics.total}
          </span>

          <span className="text-xs text-text-secondary">
            Problems Solved
          </span>

        </div>

      </div>

      <div className="space-y-3">

        {distribution.map((item) => (
          <div
            key={item.name}
            className="flex items-center justify-between text-sm"
          >

            <div className="flex items-center gap-2">

              <span
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: item.color }}
              />

              {item.name}

            </div>

            <span className="font-semibold">
              {item.value}
            </span>

          </div>
        ))}

      </div>

      {target > 0 && (
        <div className="border-t border-border mt-5 pt-4 space-y-2">

          <div className="flex justify-between text-sm">

            <span className="text-text-secondary">
              Target Progress
            </span>

            <span className="font-medium">
              {statistics.total}/{target}
            </span>

          </div>

          <ProgressBar
            value={statistics.total}
            max={target}
            showLabel
          />

        </div>
      )}

    </Card>
  );
}

export default DSAOverview;
