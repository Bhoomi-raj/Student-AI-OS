
export const taskCategories = [
  { label: "Academic", value: "academic" },
  { label: "DSA", value: "dsa" },
  { label: "Career", value: "career" },
  { label: "Skills", value: "skills" },
  { label: "Personal", value: "personal" },
  { label: "Other", value: "other" },
];

export const taskPriorities = [
  { label: "High", value: "high" },
  { label: "Medium", value: "medium" },
  { label: "Low", value: "low" },
];

export const taskStatuses = [
  { label: "Pending", value: "pending" },
  { label: "In Progress", value: "in_progress" },
  { label: "Completed", value: "completed" },
];

export const priorityVariants = {
  high: "danger",
  medium: "warning",
  low: "neutral",
};

export const statusVariants = {
  pending: "warning",
  in_progress: "primary",
  completed: "success",
};

export const priorityOrder = {
  high: 0,
  medium: 1,
  low: 2,
};

export const initialTaskForm = {
  title: "",
  description: "",
  category: "academic",
  priority: "medium",
  status: "pending",
  dueDate: "",
  estimatedMinutes: 60,
};
