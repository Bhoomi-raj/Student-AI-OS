
import {
  FileText,
  Star,
  CircleCheck,
  ListChecks,
} from "lucide-react";

import StatsCard from "../dashboard/StatsCard";

function ResumeStats({ statistics }) {
  const cards = [
    {
      title: "Total Resumes",
      value: statistics.total,
      description: `${statistics.uploaded} uploaded PDFs`,
      icon: FileText,
      variant: "primary",
    },
    {
      title: "Primary Resume",
      value: statistics.primary ? "1" : "0",
      description:
        statistics.primary?.title || "Not selected",
      icon: Star,
      variant: "warning",
    },
    {
      title: "Completeness",
      value: statistics.completeness ?? "N/A",
      suffix:
        statistics.completeness !== null ? "%" : "",
      description: "Built resume completeness",
      icon: CircleCheck,
      variant: "success",
    },
    {
      title: "Resume Checks",
      value: statistics.totalChecks
        ? `${statistics.passedChecks}/${statistics.totalChecks}`
        : "N/A",
      description: "Basic resume quality checks",
      icon: ListChecks,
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

export default ResumeStats;
