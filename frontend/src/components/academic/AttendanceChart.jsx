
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

import {
  calculateAttendance,
} from "../../utils/academicUtils";

function AttendanceChart({
  subjects = [],
  attendanceTarget = 75,
}) {
  const chartData = subjects
    .filter((subject) => subject.totalClasses > 0)
    .map((subject) => ({
      name: subject.code,
      subject: subject.name,
      attendance: Number(
        calculateAttendance(
          subject.attendedClasses,
          subject.totalClasses
        ).toFixed(1)
      ),
    }));

  return (
    <Card className="h-full min-w-0">

      <SectionHeader
        title="Subject-wise Attendance"
        subtitle="Compare attendance across subjects"
        icon={ChartColumn}
        actionLabel="Details"
        actionPath="/academics/attendance"
      />

      {chartData.length === 0 ? (
        <EmptyState
          title="No attendance records"
          description="Attendance analytics will appear here."
        />
      ) : (
        <>
          <div
            className="w-full"
            style={{
              height: Math.max(260, chartData.length * 42),
            }}
          >

            <ResponsiveContainer width="100%" height="100%">

              <BarChart
                data={chartData}
                layout="vertical"
                margin={{
                  top: 10,
                  right: 15,
                  bottom: 5,
                  left: 5,
                }}
              >

                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                  stroke="#E2E8F0"
                />

                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tickFormatter={(value) => `${value}%`}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "#64748B" }}
                />

                <YAxis
                  type="category"
                  dataKey="name"
                  width={65}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "#64748B" }}
                />

                <Tooltip
                  cursor={{ fill: "#F1F5F9" }}
                  labelFormatter={(_, payload) =>
                    payload?.[0]?.payload?.subject || ""
                  }
                  formatter={(value) => [
                    `${value}%`,
                    "Attendance",
                  ]}
                  contentStyle={{
                    borderRadius: "10px",
                    border: "1px solid #E2E8F0",
                    fontSize: "12px",
                  }}
                />

                <ReferenceLine
                  x={attendanceTarget}
                  stroke="#D97706"
                  strokeDasharray="5 5"
                />

                <Bar
                  dataKey="attendance"
                  radius={[0, 5, 5, 0]}
                  maxBarSize={24}
                >

                  {chartData.map((item) => (
                    <Cell
                      key={item.name}
                      fill={
                        item.attendance < attendanceTarget
                          ? "#DC2626"
                          : "#2563EB"
                      }
                    />
                  ))}

                </Bar>

              </BarChart>

            </ResponsiveContainer>

          </div>

          <div className="flex flex-wrap justify-center
            gap-4 mt-4 text-xs text-text-secondary">

            <span className="flex items-center gap-2">
              <span className="w-3 h-3 bg-primary rounded-sm" />
              On track
            </span>

            <span className="flex items-center gap-2">
              <span className="w-3 h-3 bg-danger rounded-sm" />
              Below target
            </span>

            <span className="flex items-center gap-2">
              <span className="w-4 border-t-2
                border-dashed border-warning" />
              Target
            </span>

          </div>
        </>
      )}

    </Card>
  );
}

export default AttendanceChart;
