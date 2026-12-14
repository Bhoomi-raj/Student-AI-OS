
import {
  Check,
  Map,
} from "lucide-react";

import Card from "../ui/Card";
import ProgressBar from "../ui/ProgressBar";
import SectionHeader from "../ui/SectionHeader";

import RoadmapMilestone from "./RoadmapMilestone";

import {
  getPhaseProgress,
} from "../../utils/roadmapUtils";

function RoadmapTimeline({
  roadmap,
  onUpdate,
  saving = false,
}) {
  return (
    <Card>

      <SectionHeader
        title="Learning Roadmap"
        subtitle="Complete milestones phase by phase"
        icon={Map}
      />

      <div className="mt-6">

        {roadmap.phases.map((phase, index) => {
          const progress = getPhaseProgress(phase);

          return (
            <div
              key={phase.id}
              className="flex gap-3 sm:gap-5"
            >

              <div className="flex flex-col items-center shrink-0">

                <div className={`w-9 h-9 rounded-full flex items-center justify-center font-semibold ${
                  progress === 100
                    ? "bg-success-light text-success"
                    : "bg-primary-light text-primary"
                }`}>

                  {progress === 100
                    ? <Check size={20} />
                    : index + 1}

                </div>

                {index < roadmap.phases.length - 1 && (
                  <div className="w-0.5 bg-border flex-1" />
                )}

              </div>

              <div className="flex-1 min-w-0 pb-7 space-y-4">

                <div className="flex flex-wrap justify-between items-center gap-2">

                  <h3 className="font-semibold">
                    {phase.title}
                  </h3>

                  <span className="text-sm font-semibold text-primary">
                    {progress}%
                  </span>

                </div>

                <ProgressBar
                  value={progress}
                  variant={
                    progress === 100
                      ? "success"
                      : "primary"
                  }
                />

                <div className="space-y-3">

                  {phase.milestones.map((milestone) => (
                    <RoadmapMilestone
                      key={milestone.id}
                      milestone={milestone}
                      saving={saving}
                      onUpdate={onUpdate}
                    />
                  ))}

                </div>

              </div>

            </div>
          );
        })}

      </div>

    </Card>
  );
}

export default RoadmapTimeline;
