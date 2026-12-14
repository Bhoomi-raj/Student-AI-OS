export const goalCategories = [
  { label: "Academic", value: "academic" },
  { label: "DSA", value: "dsa" },
  { label: "Career", value: "career" },
  { label: "Skills", value: "skills" },
  { label: "Personal", value: "personal" },
  { label: "Other", value: "other" },
];

export const goalPeriods = [
  { label: "Daily", value: "daily" },
  { label: "Weekly", value: "weekly" },
  { label: "Monthly", value: "monthly" },
  { label: "Long-term", value: "long_term" },
];

export const goalStatuses = [
  { label: "Active", value: "active" },
  { label: "Completed", value: "completed" },
  { label: "Overdue", value: "overdue" },
];

export const goalCategoryColors = {
  academic: "#2563EB",
  dsa: "#059669",
  career: "#7C3AED",
  skills: "#D97706",
  personal: "#DB2777",
  other: "#64748B",
};

export const initialGoalForm = {
  title: "",
  description: "",
  category: "academic",
  period: "weekly",
  targetValue: 10,
  currentValue: 0,
  unit: "",
  startDate: "",
  deadline: "",
};