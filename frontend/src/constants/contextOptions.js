
import {
  GraduationCap,
  Target,
  BriefcaseBusiness,
} from "lucide-react";

export const contextCategories = [
  {
    id: "academic",
    label: "Academic Data",
    description: "Subjects, attendance, exams and marks",
    icon: GraduationCap,
  },
  {
    id: "productivity",
    label: "Productivity Data",
    description: "Tasks, study sessions and goals",
    icon: Target,
  },
  {
    id: "career",
    label: "Career Data",
    description: "Skills, DSA, projects and applications",
    icon: BriefcaseBusiness,
  },
];

export const defaultContextSettings = {
  enabled: true,
  academic: true,
  productivity: true,
  career: true,
};

export const modeContextMap = {
  general: ["academic", "productivity", "career"],
  academic: ["academic"],
  planner: ["academic", "productivity"],
  career: ["career", "productivity"],
  summarizer: [],
  quiz: ["academic"],
};
