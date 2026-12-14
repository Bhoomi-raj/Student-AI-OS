import {
  LayoutDashboard,
  Layers,
  Code2,
  FolderGit2,
  BriefcaseBusiness,
  FileText,
  MessagesSquare,
  Map,
  ChartColumn,
} from "lucide-react";

export const careerNavigation = [
  {
    label: "Overview",
    path: "/career",
    icon: LayoutDashboard,
  },
  {
    label: "Skills",
    path: "/career/skills",
    icon: Layers,
  },
  {
    label: "DSA Tracker",
    path: "/career/dsa",
    icon: Code2,
  },
  {
    label: "Projects",
    path: "/career/projects",
    icon: FolderGit2,
  },
  {
    label: "Applications",
    path: "/career/applications",
    icon: BriefcaseBusiness,
  },
  {
    label: "Resume",
    path: "/career/resume",
    icon: FileText,
  },
  {
    label: "Interviews",
    path: "/career/interviews",
    icon: MessagesSquare,
  },
  {
    label: "Roadmap",
    path: "/career/roadmap",
    icon: Map,
  },
  {
    label: "Analytics",
    path: "/career/analytics",
    icon: ChartColumn,
  },
];