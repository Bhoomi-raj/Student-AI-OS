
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
  Cell,
} from "recharts";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";
import EmptyState from "../ui/EmptyState";

function PerformanceChart({ performance = [] }) {
  const chartData = performance
    .filter((subject) => subject.percentage !== null)
    .map((subject) => ({
      name: subject.name,
      code: subject.code,
      percentage: Number(
        subject.percentage.toFixed(1)
      ),
    }));

  return (
    <Card>

      <SectionHeader
        title="Subject Performance"
        subtitle="Percentage scored in recorded assessments"
        icon={ChartColumn}
      />

      {chartData.length === 0 ? (

        <EmptyState
          icon={ChartColumn}
          title="No performance data"
          description="Record examination marks to see analytics."
        />

      ) : (

        <div className="h-72 w-full">

          <ResponsiveContainer width="100%" height="100%">

            <BarChart data={chartData}>

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E2E8F0"
              />

              <XAxis
                dataKey="code"
                tick={{ fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                domain={[0, 100]}
                tickFormatter={(value) => `${value}%`}
                tick={{ fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip
                formatter={(value) => [
                  `${value}%`,
                  "Performance",
                ]}
                labelFormatter={(label, payload) =>
                  payload?.[0]?.payload?.name || label
                }
              />

              <ReferenceLine
                y={40}
                stroke="#DC2626"
                strokeDasharray="5 5"
              />

              <Bar
                dataKey="percentage"
                radius={[6, 6, 0, 0]}
                maxBarSize={45}
              >

                {chartData.map((subject) => (

                  <Cell
                    key={subject.code}
                    fill={
                      subject.percentage < 40
                        ? "#DC2626"
                        : subject.percentage < 70
                        ? "#D97706"
                        : "#2563EB"
                    }
                  />

                ))}

              </Bar>

            </BarChart>

          </ResponsiveContainer>

        </div>

      )}

    </Card>
  );
}

export default PerformanceChart;
