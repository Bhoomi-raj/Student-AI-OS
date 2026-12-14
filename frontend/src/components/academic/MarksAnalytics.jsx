
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

import { GraduationCap } from "lucide-react";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";
import EmptyState from "../ui/EmptyState";

function MarksAnalytics({
  marks = [],
  subjects = [],
}) {
  const chartData = subjects
    .map((subject) => {
      const records = marks.filter(
        (mark) => mark.subjectId === subject.id
      );

      const validRecords = records
        .map((mark) => ({
          obtained:
            mark.obtainedMarks ??
            mark.marksObtained,

          maximum:
            mark.totalMarks ??
            mark.maxMarks,
        }))
        .filter(
          (mark) =>
            Number.isFinite(mark.obtained) &&
            Number.isFinite(mark.maximum) &&
            mark.maximum > 0 &&
            mark.obtained >= 0 &&
            mark.obtained <= mark.maximum
        );

      const obtained = validRecords.reduce(
        (sum, mark) => sum + mark.obtained,
        0
      );

      const maximum = validRecords.reduce(
        (sum, mark) => sum + mark.maximum,
        0
      );

      return {
        subject: subject.code,

        percentage: maximum
          ? Number(
              ((obtained / maximum) * 100).toFixed(1)
            )
          : null,
      };
    })
    .filter((item) => item.percentage !== null);

  return (
    <Card className="min-w-0">

      <SectionHeader
        title="Subject Performance"
        subtitle="Recorded marks as a percentage"
        icon={GraduationCap}
        actionLabel="View Marks"
        actionPath="/academics/marks"
      />

      {chartData.length === 0 ? (

        <EmptyState
          icon={GraduationCap}
          title="No marks recorded"
          description="Add examination marks to view subject performance."
        />

      ) : (

        <div className="h-64 mt-5">

          <ResponsiveContainer width="100%" height="100%">

            <BarChart data={chartData}>

              <CartesianGrid
                vertical={false}
                strokeDasharray="3 3"
                stroke="#E2E8F0"
              />

              <XAxis
                dataKey="subject"
                tick={{ fontSize: 12 }}
              />

              <YAxis
                domain={[0, 100]}
                tickFormatter={(value) => `${value}%`}
              />

              <Tooltip
                formatter={(value) => [
                  `${value}%`,
                  "Score",
                ]}
              />

              <Bar
                dataKey="percentage"
                fill="#2563EB"
                radius={[6, 6, 0, 0]}
                maxBarSize={48}
              />

            </BarChart>

          </ResponsiveContainer>

        </div>

      )}

    </Card>
  );
}

export default MarksAnalytics;
