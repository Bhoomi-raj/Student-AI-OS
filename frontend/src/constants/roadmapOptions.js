
export const careerRoles = [
  {
    label: "Software Development Engineer",
    value: "sde",
    recommendedWeeks: 24,
  },
  {
    label: "AI / ML Engineer",
    value: "ai_ml",
    recommendedWeeks: 24,
  },
  {
    label: "Data Scientist",
    value: "data_science",
    recommendedWeeks: 24,
  },
  {
    label: "Frontend Developer",
    value: "frontend",
    recommendedWeeks: 16,
  },
  {
    label: "Backend Developer",
    value: "backend",
    recommendedWeeks: 20,
  },
  {
    label: "Full Stack Developer",
    value: "full_stack",
    recommendedWeeks: 24,
  },
];

export const roadmapStatuses = [
  { label: "Active", value: "active" },
  { label: "Paused", value: "paused" },
  { label: "Completed", value: "completed" },
];

export const roadmapStatusVariants = {
  active: "primary",
  paused: "warning",
  completed: "success",
};

export const milestoneStatuses = [
  { label: "Not Started", value: "not_started" },
  { label: "In Progress", value: "in_progress" },
  { label: "Completed", value: "completed" },
];

export const milestoneStatusVariants = {
  not_started: "neutral",
  in_progress: "primary",
  completed: "success",
};

export const initialRoadmapForm = {
  title: "",
  role: "sde",
  durationWeeks: 24,
  startDate: "",
  dailyHours: 3,
};
