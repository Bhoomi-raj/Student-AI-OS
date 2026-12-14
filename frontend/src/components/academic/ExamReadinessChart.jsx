
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { ClipboardList } from "lucide-react";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";
import EmptyState from "../ui/EmptyState";

function ExamReadinessChart({
  exams = [],
  subjects = [],
}) {
  const chartData = subjects.map((subject) => ({
    subject: subject.code || subject.name,

    upcoming: exams.filter(
      (exam) =>
        exam.subjectId === subject.id &&
        exam.status === "upcoming"
    ).length,

    past: exams.filter(
      (exam) =>
        exam.subjectId === subject.id &&
        exam.status === "completed"
    ).length,
  })).filter(
    (item) => item.upcoming > 0 || item.past > 0
  );

  return (
    <Card className="min-w-0">

      <SectionHeader
        title="Exam Distribution"
        subtitle="Upcoming and past examinations by subject"
        icon={ClipboardList}
        actionLabel="View Exams"
        actionPath="/academics/exams"
      />

      {chartData.length === 0 ? (

        <EmptyState
          icon={ClipboardList}
          title="No examination data"
          description="Add examinations to view subject-wise statistics."
        />

      ) : (

        <div className="h-64 mt-5">

          <ResponsiveContainer width="100%" height="100%">

            <BarChart data={chartData}>

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E2E8F0"
              />

              <XAxis
                dataKey="subject"
                tick={{ fontSize: 12 }}
              />

              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 12 }}
              />

              <Tooltip />

              <Bar
                dataKey="upcoming"
                name="Upcoming"
                fill="#2563EB"
                radius={[5, 5, 0, 0]}
                maxBarSize={40}
              />

              <Bar
                dataKey="past"
                name="Past"
                fill="#059669"
                radius={[5, 5, 0, 0]}
                maxBarSize={40}
              />

            </BarChart>

          </ResponsiveContainer>

        </div>

      )}

    </Card>
  );
}

export default ExamReadinessChart;
