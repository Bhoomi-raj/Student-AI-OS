
export const projectCategories = [
  { label: "Web Development", value: "web" },
  { label: "Mobile Development", value: "mobile" },
  { label: "AI / Machine Learning", value: "ai_ml" },
  { label: "Data Science", value: "data_science" },
  { label: "Backend Development", value: "backend" },
  { label: "Full Stack", value: "full_stack" },
  { label: "System Software", value: "systems" },
  { label: "Cloud & DevOps", value: "devops" },
  { label: "Other", value: "other" },
];

export const projectStatuses = [
  { label: "Planned", value: "planned" },
  { label: "In Progress", value: "in_progress" },
  { label: "Completed", value: "completed" },
  { label: "On Hold", value: "on_hold" },
];

export const projectStatusVariants = {
  planned: "neutral",
  in_progress: "primary",
  completed: "success",
  on_hold: "warning",
};

export const projectSortOptions = [
  { label: "Recently Updated", value: "recent" },
  { label: "Highest Progress", value: "progress" },
  { label: "Lowest Progress", value: "lowest" },
  { label: "Name (A-Z)", value: "name" },
];

export const initialProjectForm = {
  title: "",
  description: "",
  category: "full_stack",
  status: "planned",
  techStack: [],
  githubUrl: "",
  liveUrl: "",
  startDate: "",
  endDate: "",
  featured: false,
  progress: 0,
  milestones: [],
};
