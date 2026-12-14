import {
  LayoutDashboard,
  ListTodo,
  Timer,
  BookOpen,
  Target,
  Bell,
  CalendarDays,
  ChartColumn,
} from "lucide-react";

export const productivityNavigation = [
  {
    label: "Overview",
    path: "/productivity",
    icon: LayoutDashboard,
  },
  {
    label: "Tasks",
    path: "/productivity/tasks",
    icon: ListTodo,
  },
  {
    label: "Focus Timer",
    path: "/productivity/focus",
    icon: Timer,
  },
  {
    label: "Study Sessions",
    path: "/productivity/sessions",
    icon: BookOpen,
  },
  {
    label: "Goals",
    path: "/productivity/goals",
    icon: Target,
  },
  {
    label: "Reminders",
    path: "/productivity/reminders",
    icon: Bell,
  },
  {
    label: "Study Planner",
    path: "/productivity/planner",
    icon: CalendarDays,
  },
  {
    label: "Analytics",
    path: "/productivity/analytics",
    icon: ChartColumn,
  },
];  