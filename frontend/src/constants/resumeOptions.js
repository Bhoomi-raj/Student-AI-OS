
export const resumeTypes = [
  { label: "Software Engineering", value: "sde" },
  { label: "AI / Machine Learning", value: "ai_ml" },
  { label: "Data Science", value: "data_science" },
  { label: "Frontend Development", value: "frontend" },
  { label: "Backend Development", value: "backend" },
  { label: "Full Stack Development", value: "full_stack" },
  { label: "General", value: "general" },
];

export const resumeSections = [
  { key: "education", label: "Education" },
  { key: "experience", label: "Experience" },
  { key: "projects", label: "Projects" },
  { key: "achievements", label: "Achievements" },
  { key: "certifications", label: "Certifications" },
];

export const initialResumeForm = {
  title: "",
  targetRole: "",
  type: "sde",
  source: "builder",
  personalInfo: {
    fullName: "",
    email: "",
    phone: "",
    location: "",
    linkedin: "",
    github: "",
    portfolio: "",
  },
  summary: "",
  skills: [],
  education: [],
  experience: [],
  projects: [],
  achievements: [],
  certifications: [],
};

export const initialSectionEntry = {
  title: "",
  subtitle: "",
  period: "",
  description: "",
};

export const MAX_RESUME_SIZE = 5 * 1024 * 1024;
