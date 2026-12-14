
import {
  Layers,
  Code,
  Folder,
  BriefcaseBusiness,
} from "lucide-react";

import StatsCard from "../dashboard/StatsCard";

function CareerAnalyticsStats({ analytics }) {
  const {
    skills,
    dsa,
    projects,
    applications,
  } = analytics;

  const cards = [
    {
      title: "Skill Proficiency",
      value: skills.averageProficiency ?? "—",
      suffix:
        skills.averageProficiency === null
          ? ""
          : "%",
      description: `${skills.total} tracked skills`,
      icon: Layers,
      variant: "primary",
    },
    {
      title: "DSA Problems Solved",
      value: dsa.total,
      description: `Target: ${dsa.target}`,
      icon: Code,
      variant: "success",
    },
    {
      title: "Completed Projects",
      value: projects.completed,
      description: `${projects.total} total projects`,
      icon: Folder,
      variant: "primary",
    },
    {
      title: "Applications",
      value: applications.total,
      description: `${applications.active} active applications`,
      icon: BriefcaseBusiness,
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

export default CareerAnalyticsStats;
