import {
  Code2,
  Layers,
  FolderGit2,
  BriefcaseBusiness,
} from "lucide-react";

import StatsCard from "../dashboard/StatsCard";

function CareerStats({ statistics, settings }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

      <StatsCard
        title="DSA Problems Solved"
        value={statistics.dsa.total}
        description={`Target: ${settings.targetDSAProblems}`}
        icon={Code2}
        variant="primary"
      />

      <StatsCard
        title="Technical Skills"
        value={statistics.skills.total}
        description={`${statistics.skills.advanced} advanced skills`}
        icon={Layers}
        variant="success"
      />

      <StatsCard
        title="Projects Completed"
        value={statistics.projects.completed}
        description={`${statistics.projects.inProgress} in progress`}
        icon={FolderGit2}
        variant="primary"
      />

      <StatsCard
        title="Applications"
        value={statistics.applications.total}
        description={`${statistics.applications.interview} at interview stage`}
        icon={BriefcaseBusiness}
        variant="warning"
      />

    </div>
  );
}

export default CareerStats;