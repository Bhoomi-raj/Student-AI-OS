
import {
  BriefcaseBusiness,
  Users,
  Trophy,
  CircleX,
  CalendarDays,
  Bell,
  Target,
  Send,
} from "lucide-react";

import StatsCard from "../dashboard/StatsCard";

function ApplicationStats({ statistics }) {
  const cards = [
    {
      title: "Total Applications",
      value: statistics.total,
      description: `${statistics.active} active opportunities`,
      icon: BriefcaseBusiness,
      variant: "primary",
    },
    {
      title: "Interviews",
      value: statistics.interview,
      description: `${statistics.upcomingInterviews} upcoming`,
      icon: Users,
      variant: "warning",
    },
    {
      title: "Offers Received",
      value: statistics.offers,
      description: `${statistics.accepted} accepted`,
      icon: Trophy,
      variant: "success",
    },
    {
      title: "Rejected",
      value: statistics.rejected,
      description: "Closed applications",
      icon: CircleX,
      variant: "danger",
    },
    {
      title: "Submitted",
      value: statistics.submitted,
      description: "Applications sent",
      icon: Send,
      variant: "primary",
    },
    {
      title: "Offer Rate",
      value: statistics.offerRate,
      suffix: "%",
      description: "Offers per submitted application",
      icon: Target,
      variant: "success",
    },
    {
      title: "Upcoming Deadlines",
      value: statistics.upcomingDeadlines,
      description: "Within the next 7 days",
      icon: CalendarDays,
      variant: "warning",
    },
    {
      title: "Follow-ups Due",
      value: statistics.followUpsDue,
      description: "Requires your attention",
      icon: Bell,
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

export default ApplicationStats;
