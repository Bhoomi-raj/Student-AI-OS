
import {
  Code2,
  CircleCheck,
  ChartColumn,
  Flame,
  CalendarCheck,
  Bookmark,
  RotateCcw,
  Zap,
} from "lucide-react";

import StatsCard from "../dashboard/StatsCard";

function DSAStats({ statistics }) {
  const cards = [
    {
      title: "Total Solved",
      value: statistics.total,
      description: "All recorded progress",
      icon: Code2,
      variant: "primary",
    },
    {
      title: "Easy",
      value: statistics.easy,
      description: "Easy problems solved",
      icon: CircleCheck,
      variant: "success",
    },
    {
      title: "Medium",
      value: statistics.medium,
      description: "Medium problems solved",
      icon: ChartColumn,
      variant: "warning",
    },
    {
      title: "Hard",
      value: statistics.hard,
      description: "Hard problems solved",
      icon: Flame,
      variant: "danger",
    },
    {
      title: "Solved Today",
      value: statistics.todaySolved,
      description: "Today's logged progress",
      icon: CalendarCheck,
      variant: "success",
    },
    {
      title: "Current Streak",
      value: statistics.streak,
      suffix: " days",
      description: "Consecutive solving days",
      icon: Zap,
      variant: "warning",
    },
    {
      title: "Bookmarked",
      value: statistics.bookmarked,
      description: "Saved problems",
      icon: Bookmark,
      variant: "primary",
    },
    {
      title: "Needs Revision",
      value: statistics.revision,
      description: "Problems to revisit",
      icon: RotateCcw,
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

export default DSAStats;
