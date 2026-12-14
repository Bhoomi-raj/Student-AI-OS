
import { Link } from "react-router-dom";

import { Target } from "lucide-react";

import Card from "../ui/Card";
import Badge from "../ui/Badge";
import SectionHeader from "../ui/SectionHeader";

function RoadmapSkillGap({ gaps = [] }) {
  return (
    <Card>

      <SectionHeader
        title="Skill Gap Analysis"
        subtitle="Compare your skills with role requirements"
        icon={Target}
      />

      <div className="space-y-5 mt-5">

        {gaps.map((skill) => (
          <div key={skill.name} className="space-y-2">

            <div className="flex flex-wrap justify-between items-center gap-2">

              <h4 className="text-sm font-medium">
                {skill.name}
              </h4>

              <Badge
                variant={
                  !skill.tracked
                    ? "neutral"
                    : skill.gap === 0
                    ? "success"
                    : "warning"
                }
              >
                {!skill.tracked
                  ? "Not assessed"
                  : skill.gap === 0
                  ? "Target achieved"
                  : `${skill.gap}% gap`}
              </Badge>

            </div>

            <div className="relative h-2 bg-background rounded-full">

              <div
                className="absolute h-full bg-primary rounded-full"
                style={{
                  width: `${Math.min(100, skill.current)}%`,
                }}
              />

              <div
                className="absolute top-0 h-full w-0.5 bg-warning"
                style={{
                  left: `${Math.min(99.5, skill.target)}%`,
                }}
              />

            </div>

            <div className="flex justify-between text-xs text-text-secondary">

              <span>
                Current: {
                  skill.tracked
                    ? `${skill.current}%`
                    : "Unknown"
                }
              </span>

              <span>
                Target: {skill.target}%
              </span>

            </div>

          </div>
        ))}

      </div>

      <Link
        to="/career/skills"
        className="inline-block mt-5 text-sm font-medium text-primary hover:underline"
      >
        Manage Your Skills
      </Link>

    </Card>
  );
}

export default RoadmapSkillGap;
