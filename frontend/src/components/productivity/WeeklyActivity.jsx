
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

import { ChartColumn } from "lucide-react";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";

import {
  formatStudyDuration,
} from "../../utils/productivityUtils";

function WeeklyActivity({
  activity = [],
  dailyGoal = 360,
  weeklyMinutes = 0,
}) {
  return (
    <Card className="min-w-0">

      <SectionHeader
        title="Weekly Study Activity"
        subtitle="Your study hours over the last seven days"
        icon={ChartColumn}
        actionLabel="Analytics"
        actionPath="/productivity/analytics"
      />

      <div className="mt-4">

        <p className="text-2xl font-bold">
          {formatStudyDuration(weeklyMinutes)}
        </p>

        <p className="text-xs text-text-secondary">
          Total recorded study time
        </p>

      </div>

      <div className="h-64 mt-5">

        <ResponsiveContainer width="100%" height="100%">

          <BarChart data={activity}>

            <CartesianGrid
              vertical={false}
              strokeDasharray="3 3"
              stroke="#E2E8F0"
            />

            <XAxis
              dataKey="day"
              tick={{ fontSize: 12 }}
            />

            <YAxis
              tickFormatter={(value) => `${value}h`}
              tick={{ fontSize: 12 }}
              domain={[
                0,
                (maximum) => Math.max(
                  maximum,
                  dailyGoal / 60
                ),
              ]}
            />

            <Tooltip
              formatter={(value) => [
                `${value} hours`,
                "Study time",
              ]}
            />

            <ReferenceLine
              y={dailyGoal / 60}
              stroke="#D97706"
              strokeDasharray="4 4"
            />

            <Bar
              dataKey="hours"
              fill="#2563EB"
              radius={[6, 6, 0, 0]}
              maxBarSize={40}
            />

          </BarChart>

        </ResponsiveContainer>

      </div>

    </Card>
  );
}

export default WeeklyActivity;
