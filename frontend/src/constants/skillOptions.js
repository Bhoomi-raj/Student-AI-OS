
export const skillCategories = [
  { label: "Programming", value: "programming" },
  { label: "Computer Science Fundamentals", value: "fundamentals" },
  { label: "Frontend Development", value: "frontend" },
  { label: "Backend Development", value: "backend" },
  { label: "Database", value: "database" },
  { label: "AI / Machine Learning", value: "ai_ml" },
  { label: "Cloud & DevOps", value: "devops" },
  { label: "Tools & Technologies", value: "tools" },
  { label: "Soft Skills", value: "soft_skills" },
  { label: "Other", value: "other" },
];

export const skillLevels = [
  { label: "Beginner", value: "beginner" },
  { label: "Basic", value: "basic" },
  { label: "Intermediate", value: "intermediate" },
  { label: "Advanced", value: "advanced" },
  { label: "Expert", value: "expert" },
];

export const skillLevelVariants = {
  beginner: "neutral",
  basic: "warning",
  intermediate: "primary",
  advanced: "success",
  expert: "success",
};

export const skillSortOptions = [
  { label: "Highest Skill Gap", value: "gap" },
  { label: "Highest Proficiency", value: "proficiency" },
  { label: "Lowest Proficiency", value: "lowest" },
  { label: "Name (A-Z)", value: "name" },
];

export const skillCategoryColors = {
  programming: "#2563EB",
  fundamentals: "#059669",
  frontend: "#7C3AED",
  backend: "#0284C7",
  database: "#D97706",
  ai_ml: "#DB2777",
  devops: "#0891B2",
  tools: "#64748B",
  soft_skills: "#9333EA",
  other: "#94A3B8",
};

export const initialSkillForm = {
  name: "",
  category: "programming",
  proficiency: 0,
  targetProficiency: 80,
  description: "",
};
