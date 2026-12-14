
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import { Layers } from "lucide-react";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";
import EmptyState from "../ui/EmptyState";

function SkillAnalytics({ statistics }) {
  const chartData = statistics.records.slice(0, 8);

  return (
    <Card>

      <SectionHeader
        title="Skill Gap Analysis"
        subtitle="Current proficiency versus target proficiency"
        icon={Layers}
        actionLabel="Manage Skills"
        actionPath="/career/skills"
      />

      {!chartData.length ? (
        <EmptyState
          title="No skills recorded"
          description="Add skills to generate proficiency analytics."
        />
      ) : (
        <>

          <div className="grid grid-cols-2 gap-3 mt-5">

            <div className="bg-background rounded-xl p-4">

              <p className="text-xs text-text-secondary">
                Average Skill Gap
              </p>

              <p className="text-2xl font-bold text-warning mt-1">
                {statistics.averageGap}%
              </p>

            </div>

            <div className="bg-background rounded-xl p-4">

              <p className="text-xs text-text-secondary">
                Targets Achieved
              </p>

              <p className="text-2xl font-bold text-success mt-1">
                {statistics.targetsAchieved}/{statistics.total}
              </p>

            </div>

          </div>

          <div
            className="mt-5 min-w-0"
            style={{
              height: Math.max(
                240,
                chartData.length * 45
              ),
            }}
          >

            <ResponsiveContainer
              width="100%"
              height="100%"
            >

              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ left: 5, right: 10 }}
              >

                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                />

                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tick={{ fontSize: 11 }}
                />

                <YAxis
                  type="category"
                  dataKey="name"
                  width={105}
                  tick={{ fontSize: 10 }}
                />

                <Tooltip
                  formatter={(value) => `${value}%`}
                />

                <Legend />

                <Bar
                  dataKey="current"
                  name="Current"
                  fill="#2563EB"
                  radius={[0, 4, 4, 0]}
                />

                <Bar
                  dataKey="target"
                  name="Target"
                  fill="#BFDBFE"
                  radius={[0, 4, 4, 0]}
                />

              </BarChart>

            </ResponsiveContainer>

          </div>

        </>
      )}

    </Card>
  );
}

export default SkillAnalytics;
