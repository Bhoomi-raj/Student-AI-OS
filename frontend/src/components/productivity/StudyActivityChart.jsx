
import { ChartColumn } from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";

function StudyActivityChart({ analytics }) {
  return (
    <Card>

      <SectionHeader
        title="Study Activity"
        subtitle={`Study time over the last ${analytics.days} day(s)`}
        icon={ChartColumn}
      />

      <div className="h-72 w-full mt-5">

        <ResponsiveContainer width="100%" height="100%">

          <BarChart data={analytics.activity}>

            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#E2E8F0"
            />

            <XAxis
              dataKey="day"
              tick={{ fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              minTickGap={15}
            />

            <YAxis
              tick={{ fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              unit="h"
            />

            <Tooltip
              formatter={(value) => [
                `${value} hours`,
                "Study Time",
              ]}
            />

            <ReferenceLine
              y={analytics.dailyTarget / 60}
              stroke="#D97706"
              strokeDasharray="5 5"
              label={{
                value: "Daily Target",
                fontSize: 11,
                fill: "#D97706",
              }}
            />

            <Bar
              dataKey="hours"
              fill="#2563EB"
              radius={[5, 5, 0, 0]}
              maxBarSize={36}
            />

          </BarChart>

        </ResponsiveContainer>

      </div>

    </Card>
  );
}

export default StudyActivityChart;
