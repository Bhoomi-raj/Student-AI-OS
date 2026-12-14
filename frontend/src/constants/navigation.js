import {
  LayoutDashboard,
  BookOpen,
  ListTodo,
  BriefcaseBusiness,
  Sparkles,
  Settings,
} from "lucide-react";

export const navigationItems = [
  {
    label: "Dashboard",
    path: "/",
    icon: LayoutDashboard,
  },
  {
    label: "Academics",
    path: "/academics",
    icon: BookOpen,
  },
  {
    label: "Productivity",
    path: "/productivity",
    icon: ListTodo,
  },
  {
    label: "Career",
    path: "/career",
    icon: BriefcaseBusiness,
  },
  {
    label: "AI Assistant",
    path: "/ai",
    icon: Sparkles,
  },
];

export const settingsItem = {
  label: "Settings",
  path: "/settings",
  icon: Settings,
};