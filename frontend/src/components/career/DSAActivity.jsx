
import { ChartColumn, Flame } from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";

function DSAActivity({ activity = [], streak = 0 }) {
  const total = activity.reduce(
    (sum, day) => sum + day.solved,
    0
  );

  return (
    <Card>

      <SectionHeader
        title="Weekly DSA Activity"
        subtitle="Problems solved during the last seven days"
        icon={ChartColumn}
      />

      <div className="flex flex-wrap gap-6 mt-5">

        <div>
          <p className="text-xs text-text-secondary">
            This Week
          </p>
          <p className="text-2xl font-bold mt-1">
            {total}
          </p>
        </div>

        <div>
          <p className="text-xs text-text-secondary">
            Current Streak
          </p>
          <p className="flex items-center gap-2 text-2xl font-bold mt-1">
            <Flame size={22} className="text-warning" />
            {streak} days
          </p>
        </div>

      </div>

      <div className="h-64 mt-6">

        <ResponsiveContainer width="100%" height="100%">

          <BarChart data={activity}>

            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#E2E8F0"
            />

            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              fontSize={12}
            />

            <YAxis
              allowDecimals={false}
              axisLine={false}
              tickLine={false}
              fontSize={12}
            />

            <Tooltip />

            <Bar
              dataKey="solved"
              name="Problems Solved"
              fill="#2563EB"
              radius={[6, 6, 0, 0]}
              maxBarSize={40}
            />

          </BarChart>

        </ResponsiveContainer>

      </div>

      <p className="text-xs text-text-muted mt-3">
        Activity is calculated from individually logged problems.
      </p>

    </Card>
  );
}

export default DSAActivity;
