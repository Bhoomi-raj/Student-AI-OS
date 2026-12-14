
import { ChartPie } from "lucide-react";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";
import EmptyState from "../ui/EmptyState";

import {
  getSkillDistribution,
} from "../../utils/skillUtils";

function SkillDistribution({ skills = [] }) {
  const distribution = getSkillDistribution(skills);

  return (
    <Card>

      <SectionHeader
        title="Skill Distribution"
        subtitle="Skills across technical categories"
        icon={ChartPie}
      />

      {!distribution.length ? (
        <EmptyState
          icon={ChartPie}
          title="No skill data"
          description="Add skills to view your distribution."
        />
      ) : (
        <>
          <div className="relative h-56 mt-4">

            <ResponsiveContainer width="100%" height="100%">

              <PieChart>

                <Pie
                  data={distribution}
                  dataKey="count"
                  nameKey="name"
                  innerRadius="55%"
                  outerRadius="80%"
                  paddingAngle={3}
                >

                  {distribution.map((item) => (
                    <Cell
                      key={item.category}
                      fill={item.color}
                    />
                  ))}

                </Pie>

                <Tooltip />

              </PieChart>

            </ResponsiveContainer>

            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">

              <span className="text-3xl font-bold">
                {skills.length}
              </span>

              <span className="text-xs text-text-secondary">
                Total Skills
              </span>

            </div>

          </div>

          <div className="space-y-3">

            {distribution.map((item) => (
              <div
                key={item.category}
                className="flex justify-between items-center gap-3 text-sm"
              >

                <div className="flex items-center gap-2">

                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{
                      backgroundColor: item.color,
                    }}
                  />

                  {item.name}

                </div>

                <span className="font-semibold">
                  {item.count}
                </span>

              </div>
            ))}

          </div>
        </>
      )}

    </Card>
  );
}

export default SkillDistribution;
