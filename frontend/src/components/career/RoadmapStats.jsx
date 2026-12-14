
import {
  Map,
  Target,
  CircleCheck,
  ListTodo,
} from "lucide-react";

import StatsCard from "../dashboard/StatsCard";

function RoadmapStats({ statistics }) {
  const cards = [
    {
      title: "Total Roadmaps",
      value: statistics.total,
      description: "Career learning paths",
      icon: Map,
      variant: "primary",
    },
    {
      title: "Active Roadmaps",
      value: statistics.active,
      description: "Currently pursuing",
      icon: Target,
      variant: "primary",
    },
    {
      title: "Completed Roadmaps",
      value: statistics.completed,
      description: "Learning paths finished",
      icon: CircleCheck,
      variant: "success",
    },
    {
      title: "Milestones Completed",
      value: statistics.completedMilestones,
      description:
        `Out of ${statistics.totalMilestones} milestones`,
      icon: ListTodo,
      variant: "warning",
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

export default RoadmapStats;
