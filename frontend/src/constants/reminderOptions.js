export const reminderCategories = [
  { label: "Academic", value: "academic" },
  { label: "DSA", value: "dsa" },
  { label: "Career", value: "career" },
  { label: "Skills", value: "skills" },
  { label: "Personal", value: "personal" },
  { label: "Other", value: "other" },
];

export const reminderPriorities = [
  { label: "High", value: "high" },
  { label: "Medium", value: "medium" },
  { label: "Low", value: "low" },
];

export const reminderStatuses = [
  { label: "Pending", value: "pending" },
  { label: "Today", value: "today" },
  { label: "Upcoming", value: "upcoming" },
  { label: "Overdue", value: "overdue" },
  { label: "Completed", value: "completed" },
];

export const snoozeOptions = [
  { label: "5 minutes", value: 5 },
  { label: "15 minutes", value: 15 },
  { label: "30 minutes", value: 30 },
  { label: "1 hour", value: 60 },
];

export const reminderPriorityVariants = {
  high: "danger",
  medium: "warning",
  low: "neutral",
};

export const initialReminderForm = {
  title: "",
  description: "",
  category: "academic",
  priority: "medium",
  date: "",
  time: "09:00",
};