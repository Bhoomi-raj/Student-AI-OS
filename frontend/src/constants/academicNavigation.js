import {
  LayoutDashboard,
  BookOpen,
  CalendarCheck,
  CalendarDays,
  ClipboardList,
  GraduationCap,
  FileCheck,
  FolderOpen,
  Layers,
  ChartColumn,
} from "lucide-react";

export const academicNavigation = [
  {
    label: "Overview",
    path: "/academics",
    icon: LayoutDashboard,
  },
  {
    label: "Subjects",
    path: "/academics/subjects",
    icon: BookOpen,
  },
  {
    label: "Attendance",
    path: "/academics/attendance",
    icon: CalendarCheck,
  },
  {
    label: "Timetable",
    path: "/academics/timetable",
    icon: CalendarDays,
  },
  {
    label: "Exams",
    path: "/academics/exams",
    icon: ClipboardList,
  },
  {
    label: "Marks & CGPA",
    path: "/academics/marks",
    icon: GraduationCap,
  },
  {
    label: "Assignments",
    path: "/academics/assignments",
    icon: FileCheck,
  },
  {
    label: "Materials",
    path: "/academics/materials",
    icon: FolderOpen,
  },
  {
    label: "Semesters",
    path: "/academics/semesters",
    icon: Layers,
  },
  {
    label: "Analytics",
    path: "/academics/analytics",
    icon: ChartColumn,
  },
];