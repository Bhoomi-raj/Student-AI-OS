
import {
  TrendingUp,
  TrendingDown,
  Minus,
} from "lucide-react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";
import EmptyState from "../ui/EmptyState";

function SemesterPerformance({ semesters = [] }) {
  const chartData = semesters
    .filter((semester) => semester.sgpa !== null)
    .sort((a, b) => a.number - b.number)
    .map((semester) => ({
      name: `Sem ${semester.number}`,
      sgpa: semester.sgpa,
    }));

  const first = chartData[0];
  const last = chartData[chartData.length - 1];

  const change =
    chartData.length >= 2
      ? last.sgpa - first.sgpa
      : 0;

  const TrendIcon =
    change > 0
      ? TrendingUp
      : change < 0
      ? TrendingDown
      : Minus;

  return (
    <Card className="h-full min-w-0">

      <SectionHeader
        title="Semester Performance"
        subtitle="Track your SGPA across semesters"
        icon={TrendingUp}
        actionLabel="View marks"
        actionPath="/academics/marks"
      />

      {chartData.length === 0 ? (
        <EmptyState
          title="No semester results"
          description="Your SGPA history will appear here."
        />
      ) : (
        <>
          <div className="w-full h-64">

            <ResponsiveContainer width="100%" height="100%">

              <AreaChart
                data={chartData}
                margin={{
                  top: 10,
                  right: 15,
                  left: -20,
                  bottom: 0,
                }}
              >

                <defs>
                  <linearGradient
                    id="sgpaGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor="#2563EB"
                      stopOpacity={0.25}
                    />

                    <stop
                      offset="95%"
                      stopColor="#2563EB"
                      stopOpacity={0.02}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E2E8F0"
                />

                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "#64748B" }}
                />

                <YAxis
                  domain={[0, 10]}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "#64748B" }}
                />

                <Tooltip
                  formatter={(value) => [
                    Number(value).toFixed(2),
                    "SGPA",
                  ]}
                />

                <Area
                  type="monotone"
                  dataKey="sgpa"
                  stroke="#2563EB"
                  strokeWidth={3}
                  fill="url(#sgpaGradient)"
                  dot={{
                    r: 4,
                    fill: "#2563EB",
                  }}
                  activeDot={{ r: 6 }}
                />

              </AreaChart>

            </ResponsiveContainer>

          </div>

          <div className="grid grid-cols-2 gap-4
            border-t border-border mt-4 pt-4">

            <div>
              <p className="text-xs text-text-secondary">
                Latest SGPA
              </p>

              <p className="text-xl font-bold mt-1">
                {last.sgpa.toFixed(2)}
              </p>
            </div>

            <div>
              <p className="text-xs text-text-secondary">
                Overall change
              </p>

              <div
                className={`flex items-center gap-2 mt-1
                  ${
                    change > 0
                      ? "text-success"
                      : change < 0
                      ? "text-danger"
                      : "text-text-secondary"
                  }`}
              >
                <TrendIcon size={18} />

                <span className="text-xl font-bold">
                  {change > 0 ? "+" : ""}
                  {change.toFixed(2)}
                </span>

              </div>
            </div>

          </div>
        </>
      )}

    </Card>
  );
}

export default SemesterPerformance;
