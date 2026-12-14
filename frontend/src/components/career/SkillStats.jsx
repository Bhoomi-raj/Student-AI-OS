
import {
  Layers,
  ChartColumn,
  Award,
  Target,
} from "lucide-react";

import StatsCard from "../dashboard/StatsCard";

function SkillStats({ statistics }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

      <StatsCard
        title="Total Skills"
        value={statistics.total}
        description={`${statistics.targetsAchieved} targets achieved`}
        icon={Layers}
        variant="primary"
      />

      <StatsCard
        title="Average Proficiency"
        value={statistics.averageProficiency}
        suffix="%"
        description="Across all tracked skills"
        icon={ChartColumn}
        variant="primary"
      />

      <StatsCard
        title="Advanced Skills"
        value={statistics.advanced}
        description="80% proficiency or above"
        icon={Award}
        variant="success"
      />

      <StatsCard
        title="Average Skill Gap"
        value={statistics.averageGap}
        suffix="%"
        description={`${statistics.needsImprovement} priority skills`}
        icon={Target}
        variant="warning"
      />

    </div>
  );
}

export default SkillStats;
