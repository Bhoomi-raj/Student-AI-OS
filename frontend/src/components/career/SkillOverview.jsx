import { Layers } from "lucide-react";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";
import ProgressBar from "../ui/ProgressBar";
import EmptyState from "../ui/EmptyState";

function SkillOverview({ skills = [] }) {
  return (
    <Card>

      <SectionHeader
        title="Technical Skills"
        subtitle="Your current skill proficiency"
        icon={Layers}
        actionLabel="View all"
        actionPath="/career/skills"
      />

      {!skills.length ? (
        <EmptyState
          icon={Layers}
          title="No skills added"
          description="Start tracking your technical skills."
        />
      ) : (
        <div className="space-y-5 mt-5">

          {skills.slice(0, 6).map((skill) => (
            <div key={skill.id}>

              <div className="flex justify-between gap-3 text-sm mb-2">

                <span className="font-medium">
                  {skill.name}
                </span>

                <span className="text-text-secondary">
                  {skill.proficiency}%
                </span>

              </div>

              <ProgressBar
                value={skill.proficiency}
                variant={
                  skill.proficiency >= 80
                    ? "success"
                    : skill.proficiency >= 60
                    ? "primary"
                    : "warning"
                }
              />

            </div>
          ))}

        </div>
      )}

    </Card>
  );
}

export default SkillOverview;