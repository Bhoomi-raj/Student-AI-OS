
import {
  FolderCode,
  CircleCheck,
  Clock,
  Award,
} from "lucide-react";

import StatsCard from "../dashboard/StatsCard";

function ProjectStats({ statistics }) {
  const cards = [
    {
      title: "Total Projects",
      value: statistics.total,
      description: `${statistics.featured} featured projects`,
      icon: FolderCode,
      variant: "primary",
    },
    {
      title: "Completed",
      value: statistics.completed,
      description: "Finished projects",
      icon: CircleCheck,
      variant: "success",
    },
    {
      title: "In Progress",
      value: statistics.inProgress,
      description: `${statistics.planned} planned projects`,
      icon: Clock,
      variant: "warning",
    },
    {
      title: "Portfolio Readiness",
      value: statistics.readiness,
      suffix: "%",
      description: "Portfolio completeness score",
      icon: Award,
      variant: "primary",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => (
        <StatsCard key={card.title} {...card} />
      ))}
    </div>
  );
}

export default ProjectStats;
