
import {
  CalendarCheck,
  GraduationCap,
  ClipboardList,
  ListTodo,
} from "lucide-react";

import StatsCard from "./StatsCard";

function DashboardStats({ statistics = {} }) {
  const {
    attendance = {},
    cgpa = {},
    upcomingExams = {},
    pendingTasks = {},
  } = statistics ?? {};

  const hasAttendance =
    attendance.value != null &&
    Number.isFinite(Number(attendance.value));

  const hasCGPA =
    cgpa.value != null &&
    Number.isFinite(Number(cgpa.value));

  const examCount = upcomingExams.count;
  const taskCount = pendingTasks.count;

  const cards = [
    {
      title: "Overall Attendance",

      value: hasAttendance
        ? `${Number(attendance.value).toFixed(1)}%`
        : "—",

      description: hasAttendance
        ? "Recorded attendance"
        : "No attendance data available",

      icon: CalendarCheck,
      variant: "success",
      descriptionVariant: "default",
    },

    {
      title: "Current CGPA",

      value: hasCGPA
        ? Number(cgpa.value).toFixed(2)
        : "—",

      suffix: hasCGPA
        ? `/ ${cgpa.maximum ?? 10}`
        : "",

      description: hasCGPA
        ? "Academic performance"
        : "No academic results available",

      icon: GraduationCap,
      variant: "primary",
      descriptionVariant: "default",
    },

    {
      title: "Upcoming Exams",

      value: examCount == null
        ? "—"
        : String(examCount).padStart(2, "0"),

      description:
        examCount == null
          ? "Exam data unavailable"
          : examCount === 0
            ? "No upcoming exams"
            : upcomingExams.nextExamInDays === 0
              ? "Next exam today"
              : upcomingExams.nextExamInDays != null
                ? `Next exam in ${upcomingExams.nextExamInDays} days`
                : "Upcoming scheduled exams",

      icon: ClipboardList,
      variant: "warning",
      descriptionVariant: "warning",
    },

    {
      title: "Pending Tasks",

      value: taskCount == null
        ? "—"
        : String(taskCount).padStart(2, "0"),

      description:
        taskCount == null
          ? "Task data unavailable"
          : taskCount === 0
            ? "No pending tasks"
            : pendingTasks.highPriority != null
              ? `${pendingTasks.highPriority} high priority`
              : "Incomplete tasks",

      icon: ListTodo,
      variant: "danger",

      descriptionVariant:
        pendingTasks.highPriority > 0
          ? "danger"
          : "success",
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
