export const plannerPriorities = {
  high: 40,
  medium: 25,
  low: 10,
};

export const plannerModes = [
  { label: "Balanced", value: "balanced" },
  { label: "Exam Focused", value: "exam" },
  { label: "Task Focused", value: "task" },
  { label: "Career Focused", value: "career" },
];

export const studyBlockOptions = [
  { label: "25 minutes", value: 25 },
  { label: "30 minutes", value: 30 },
  { label: "45 minutes", value: 45 },
  { label: "60 minutes", value: 60 },
  { label: "90 minutes", value: 90 },
];

export const breakOptions = [
  { label: "5 minutes", value: 5 },
  { label: "10 minutes", value: 10 },
  { label: "15 minutes", value: 15 },
  { label: "20 minutes", value: 20 },
];

export const plannerCategoryColors = {
  academic: "#2563EB",
  dsa: "#059669",
  career: "#7C3AED",
  skills: "#D97706",
  personal: "#DB2777",
  other: "#64748B",
};

export const initialPlannerSettings = {
  date: "",
  startTime: "09:00",
  availableHours: 6,
  blockMinutes: 60,
  breakMinutes: 10,
  mode: "balanced",
  includeTasks: true,
  includeExams: true,
  includeAssignments: true,
  includeRevision: true,
};