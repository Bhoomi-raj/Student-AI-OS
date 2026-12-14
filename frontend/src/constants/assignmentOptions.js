export const assignmentPriorities = [
  { label: "High", value: "high" },
  { label: "Medium", value: "medium" },
  { label: "Low", value: "low" },
];

export const assignmentStatuses = [
  { label: "Pending", value: "pending" },
  { label: "In Progress", value: "in_progress" },
  { label: "Submitted", value: "submitted" },
  { label: "Graded", value: "graded" },
];

export const initialAssignmentForm = {
  subjectId: "",
  title: "",
  description: "",
  dueDate: "",
  priority: "medium",
  status: "pending",
  estimatedHours: 2,
};