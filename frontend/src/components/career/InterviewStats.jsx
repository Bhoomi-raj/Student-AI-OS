
import {
  BookOpen,
  CircleCheck,
  MessagesSquare,
  Target,
} from "lucide-react";

import StatsCard from "../dashboard/StatsCard";

function InterviewStats({ statistics }) {
  const cards = [
    {
      title: "Question Bank",
      value: statistics.totalQuestions,
      description: `${statistics.bookmarked} bookmarked`,
      icon: BookOpen,
      variant: "primary",
    },
    {
      title: "Questions Prepared",
      value: statistics.prepared,
      description:
        `${statistics.preparationProgress}% completed`,
      icon: CircleCheck,
      variant: "success",
    },
    {
      title: "Mock Interviews",
      value: statistics.totalInterviews,
      description: "Completed practice sessions",
      icon: MessagesSquare,
      variant: "primary",
    },
    {
      title: "Average Score",
      value: statistics.averageScore ?? "N/A",
      suffix:
        statistics.averageScore !== null ? "%" : "",
      description: "Self-assessed performance",
      icon: Target,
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

export default InterviewStats;
