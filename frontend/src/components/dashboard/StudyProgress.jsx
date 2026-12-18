
import { ChartColumn, Clock, TrendingUp } from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
} from "recharts";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";
import ProgressBar from "../ui/ProgressBar";

function StudyProgress({ studyProgress }) {
  const {
    weeklyTarget,
    dailyTarget,
    weeklyData,
  } = studyProgress;

  const totalHours = weeklyData.reduce(
    (total, item) => total + item.hours,
    0
  );

  const percentage =
    weeklyTarget > 0
      ? Math.round((totalHours / weeklyTarget) * 100)
      : 0;

  const averageHours =
    weeklyData.length > 0
      ? totalHours / weeklyData.length
      : 0;

 const bestDay = weeklyData
  .filter((item) => item.hours > 0)
  .reduce(
    (best, current) =>
      !best || current.hours > best.hours
        ? current
        : best,
    null
  );

  return (
    <Card className="h-full min-w-0">

      <SectionHeader
        title="Study Progress"
        subtitle="Your weekly learning activity"
        icon={ChartColumn}
        actionLabel="View analytics"
        actionPath="/productivity"
      />

      {/* Weekly Target */}

      <div className="flex items-center justify-between gap-4">

        <div>
          <h3 className="text-3xl font-bold text-text-primary">
            {Number(totalHours.toFixed(2))}h
          </h3>

          <p className="text-xs text-text-secondary mt-1">
            of {weeklyTarget}h weekly target
          </p>
        </div>

        <div className="text-right">
          <p className="text-2xl font-bold text-primary">
            {percentage}%
          </p>

          <p className="text-xs text-text-secondary">
            Goal achieved
          </p>
        </div>

      </div>

      {weeklyTarget > 0 ? (
  <ProgressBar
    value={Math.min(totalHours, weeklyTarget)}
    max={weeklyTarget}
    variant={
      totalHours >= weeklyTarget
        ? "success"
        : "primary"
    }
    className="mt-4"
  />
) : (
  <p className="mt-4 text-xs text-text-secondary">
    No weekly study target configured.
  </p>
)}

      {/* Weekly Study Chart */}

      <div className="w-full h-64 mt-6">

        <ResponsiveContainer width="100%" height="100%">

          <BarChart
            data={weeklyData}
            margin={{
              top: 10,
              right: 5,
              left: -20,
              bottom: 0,
            }}
          >

            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#E2E8F0"
            />

            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{
                fill: "#64748B",
                fontSize: 12,
              }}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{
                fill: "#64748B",
                fontSize: 12,
              }}
              tickFormatter={(value) => `${value}h`}
              domain={[
                0,
                (dataMax) =>
                  Math.max(dataMax, dailyTarget) + 1,
              ]}
            />

            <Tooltip
              cursor={{ fill: "#EFF6FF" }}
              formatter={(value) => [
                `${Number(value).toFixed(2)} hours`,
                "Study time",
              ]}
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid #E2E8F0",
                fontSize: "12px",
              }}
            />

            <ReferenceLine
              y={dailyTarget}
              stroke="#D97706"
              strokeDasharray="5 5"
            />

            <Bar
              dataKey="hours"
              radius={[6, 6, 0, 0]}
              maxBarSize={40}
            >

              {weeklyData.map((item) => (
                <Cell
                  key={item.day}
                  fill={
                    item.hours >= dailyTarget
                      ? "#2563EB"
                      : "#93C5FD"
                  }
                />
              ))}

            </Bar>

          </BarChart>

        </ResponsiveContainer>

      </div>

      {/* Chart Legend */}

      <div className="flex flex-wrap items-center justify-center gap-5 mt-3">

        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 bg-primary rounded-sm" />
          <span className="text-xs text-text-secondary">
            Study hours
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="w-4 border-t-2 border-dashed border-warning" />
          <span className="text-xs text-text-secondary">
            Daily target
          </span>
        </div>

      </div>

      {/* Additional Statistics */}

      <div className="grid grid-cols-2 gap-4 border-t border-border mt-5 pt-5">

        <div className="flex items-center gap-3">

          <div className="w-10 h-10 rounded-lg bg-primary-light flex items-center justify-center shrink-0">
            <Clock size={18} className="text-primary" />
          </div>

          <div>
            <p className="text-xs text-text-secondary">
              Daily average
            </p>

            <p className="text-lg font-bold">
              {averageHours.toFixed(1)}h
            </p>
          </div>

        </div>

        <div className="flex items-center gap-3">

          <div className="w-10 h-10 rounded-lg bg-success-light flex items-center justify-center shrink-0">
            <TrendingUp
              size={18}
              className="text-success"
            />
          </div>

          <div>
            <p className="text-xs text-text-secondary">
              Most productive
            </p>

            <p className="text-lg font-bold">
              {bestDay?.day || "N/A"}
            </p>
          </div>

        </div>

      </div>

    </Card>
  );
}

export default StudyProgress;
