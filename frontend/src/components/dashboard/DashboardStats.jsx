
import {
  CalendarCheck,
  GraduationCap,
  ClipboardList,
  ListTodo,
} from "lucide-react";

import StatsCard from "./StatsCard";

function DashboardStats({ statistics }) {
  const {
    attendance,
    cgpa,
    upcomingExams,
    pendingTasks,
  } = statistics;

  const cards = [
    {
      title: "Overall Attendance",
      value: `${attendance.value}%`,
      description: `${attendance.change >= 0 ? "+" : ""}${attendance.change} pp change`,
      icon: CalendarCheck,
      variant: "success",
      descriptionVariant:
        attendance.change >= 0 ? "success" : "danger",
    },
    {
      title: "Current CGPA",
      value: cgpa.value.toFixed(2),
      suffix: `/ ${cgpa.maximum}`,
      description: `${cgpa.change >= 0 ? "+" : ""}${cgpa.change} this semester`,
      icon: GraduationCap,
      variant: "primary",
      descriptionVariant:
        cgpa.change >= 0 ? "success" : "danger",
    },
    {
      title: "Upcoming Exams",
      value: String(upcomingExams.count).padStart(2, "0"),
      description:
        upcomingExams.count > 0
          ? `Next exam in ${upcomingExams.nextExamInDays} days`
          : "No upcoming exams",
      icon: ClipboardList,
      variant: "warning",
      descriptionVariant: "warning",
    },
    {
      title: "Pending Tasks",
      value: String(pendingTasks.count).padStart(2, "0"),
      description: `${pendingTasks.highPriority} high priority`,
      icon: ListTodo,
      variant: "danger",
      descriptionVariant:
        pendingTasks.highPriority > 0 ? "danger" : "success",
    },
  ];

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

      {cards.map((card) => (
        <StatsCard
          key={card.title}
          {...card}
        />
      ))}

    </section>
  );
}

export default DashboardStats;
