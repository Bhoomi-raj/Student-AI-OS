export const sessionCategories = [
  { label: "Academic", value: "academic" },
  { label: "DSA", value: "dsa" },
  { label: "Career", value: "career" },
  { label: "Skills", value: "skills" },
  { label: "Personal", value: "personal" },
  { label: "Other", value: "other" },
];

export const sessionSources = [
  { label: "Manual", value: "manual" },
  { label: "Pomodoro", value: "pomodoro" },
];

export const categoryColors = {
  academic: "#2563EB",
  dsa: "#059669",
  career: "#7C3AED",
  skills: "#D97706",
  personal: "#DB2777",
  other: "#64748B",
};

export const initialSessionForm = {
  title: "",
  category: "academic",
  date: "",
  hours: 1,
  minutes: 0,
  taskId: "",
  notes: "",
};