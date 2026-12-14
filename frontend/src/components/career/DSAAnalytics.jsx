
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { Code } from "lucide-react";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";
import ProgressBar from "../ui/ProgressBar";

function DSAAnalytics({ statistics }) {
  return (
    <Card>

      <SectionHeader
        title="DSA Performance"
        subtitle="Problem-solving progress and topic mastery"
        icon={Code}
        actionLabel="View Tracker"
        actionPath="/career/dsa"
      />

      <div className="relative h-56 mt-4">

        {statistics.total > 0 ? (
          <>

            <ResponsiveContainer
              width="100%"
              height="100%"
            >

              <PieChart>

                <Pie
                  data={statistics.distribution}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={65}
                  outerRadius={85}
                  paddingAngle={3}
                  stroke="none"
                >

                  {statistics.distribution.map(
                    (item) => (
                      <Cell
                        key={item.name}
                        fill={item.color}
                      />
                    )
                  )}

                </Pie>

                <Tooltip />

              </PieChart>

            </ResponsiveContainer>

            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">

              <p className="text-3xl font-bold">
                {statistics.total}
              </p>

              <p className="text-xs text-text-secondary">
                Problems Solved
              </p>

            </div>

          </>
        ) : (
          <div className="h-full flex items-center justify-center text-sm text-text-secondary">
            No solved problems recorded
          </div>
        )}

      </div>

      <div className="grid grid-cols-3 gap-3">

        {statistics.distribution.map((item) => (
          <div
            key={item.name}
            className="text-center bg-background rounded-lg p-3"
          >

            <p
              className="text-lg font-bold"
              style={{ color: item.color }}
            >
              {item.value}
            </p>

            <p className="text-xs text-text-secondary">
              {item.name}
            </p>

          </div>
        ))}

      </div>

      <div className="space-y-2 mt-5">

        <div className="flex justify-between text-sm">

          <span>DSA Target Progress</span>

          <span className="font-semibold">
            {statistics.targetProgress ?? 0}%
          </span>

        </div>

        <ProgressBar
          value={statistics.targetProgress ?? 0}
        />

        <p className="text-xs text-text-secondary">
          {statistics.remaining} problems remaining
        </p>

      </div>

      {statistics.weakTopics.length > 0 && (
        <div className="mt-5 space-y-3">

          <h4 className="text-sm font-semibold">
            Topics Needing Practice
          </h4>

          {statistics.weakTopics
            .slice(0, 4)
            .map((topic) => (
              <div
                key={topic.name}
                className="space-y-1"
              >

                <div className="flex justify-between text-xs">

                  <span>{topic.name}</span>

                  <span>{topic.progress}%</span>

                </div>

                <ProgressBar
                  value={topic.progress}
                  variant="warning"
                />

              </div>
            ))}

        </div>
      )}

    </Card>
  );
}

export default DSAAnalytics;
