
import { Target } from "lucide-react";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";
import EmptyState from "../ui/EmptyState";
import ProgressBar from "../ui/ProgressBar";

import {
  getSkillGap,
  sortSkills,
} from "../../utils/skillUtils";

function SkillGapAnalysis({ skills = [] }) {
  const priorities = sortSkills(skills, "gap")
    .filter((skill) => getSkillGap(skill) > 0)
    .slice(0, 5);

  return (
    <Card>

      <SectionHeader
        title="Skill Gap Analysis"
        subtitle="Priority areas for improvement"
        icon={Target}
      />

      {!priorities.length ? (
        <EmptyState
          icon={Target}
          title={
            skills.length
              ? "All targets achieved"
              : "No skills added"
          }
          description={
            skills.length
              ? "Set new learning targets to keep improving."
              : "Add skills to identify your learning gaps."
          }
        />
      ) : (
        <div className="space-y-5 mt-5">

          {priorities.map((skill) => {
            const gap = getSkillGap(skill);

            return (
              <div key={skill.id}>

                <div className="flex justify-between gap-3 text-sm mb-2">

                  <span className="font-medium">
                    {skill.name}
                  </span>

                  <span className="text-warning font-medium shrink-0">
                    {gap}% gap
                  </span>

                </div>

                <ProgressBar
                  value={gap}
                  variant={
                    gap >= 30 ? "danger" : "warning"
                  }
                />

                <p className="text-xs text-text-muted mt-2">
                  Current: {skill.proficiency}% ·
                  Target: {skill.targetProficiency}%
                </p>

              </div>
            );
          })}

        </div>
      )}

    </Card>
  );
}

export default SkillGapAnalysis;
