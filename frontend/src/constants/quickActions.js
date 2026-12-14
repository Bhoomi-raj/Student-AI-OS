import {
  ListPlus,
  Upload,
  Timer,
  Sparkles,
} from "lucide-react";

export const quickActions = [
  {
    id: 1,
    title: "Add Task",
    description: "Organize your work",
    icon: ListPlus,
    variant: "primary",
    path: "/productivity?action=add-task",
  },
  {
    id: 2,
    title: "Upload Notes",
    description: "Manage study materials",
    icon: Upload,
    variant: "success",
    path: "/academics?action=upload-notes",
  },
  {
    id: 3,
    title: "Focus Session",
    description: "Start a study session",
    icon: Timer,
    variant: "warning",
    path: "/productivity?action=focus-session",
  },
  {
    id: 4,
    title: "Ask AI",
    description: "Get intelligent assistance",
    icon: Sparkles,
    variant: "violet",
    path: "/ai",
  },
];