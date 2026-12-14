
import { getLocalDate } from "../../utils/attendanceUtils";

function relativeDate(days = 0) {
  const date = new Date();

  date.setDate(date.getDate() + days);

  return getLocalDate(date);
}

export const careerData = {
  settings: {
    targetRole: "Software Development Engineer",
    targetOpportunity: "Internship",
    targetDSAProblems: 500,
    targetSkills: 10,
    targetProjects: 5,
    weeklyApplicationTarget: 10,
  },

  skills: [
    {
      id: 1,
      name: "Data Structures & Algorithms",
      category: "fundamentals",
      proficiency: 80,
      targetProficiency: 90,
    },
    {
      id: 2,
      name: "Python",
      category: "programming",
      proficiency: 75,
      targetProficiency: 90,
    },
    {
      id: 3,
      name: "C++",
      category: "programming",
      proficiency: 85,
      targetProficiency: 90,
    },
    {
      id: 4,
      name: "FastAPI",
      category: "backend",
      proficiency: 60,
      targetProficiency: 85,
    },
    {
      id: 5,
      name: "Machine Learning",
      category: "ai_ml",
      proficiency: 55,
      targetProficiency: 80,
    },
    {
      id: 6,
      name: "React",
      category: "frontend",
      proficiency: 45,
      targetProficiency: 80,
    },
    {
      id: 7,
      name: "SQL",
      category: "database",
      proficiency: 70,
      targetProficiency: 85,
    },
    {
      id: 8,
      name: "Git & GitHub",
      category: "tools",
      proficiency: 75,
      targetProficiency: 90,
    },
  ],

  dsa: {
    baseline: {
      easy: 150,
      medium: 160,
      hard: 40,
    },

    problems: [],

    topics: [
      { id: 1, name: "Arrays", progress: 90 },
      { id: 2, name: "Strings", progress: 85 },
      { id: 3, name: "Linked Lists", progress: 80 },
      { id: 4, name: "Trees", progress: 70 },
      { id: 5, name: "Graphs", progress: 60 },
      { id: 6, name: "Dynamic Programming", progress: 45 },
      { id: 7, name: "Backtracking", progress: 50 },
      { id: 8, name: "Binary Search", progress: 85 },
    ],
  },

  projects: [
    {
      id: 1,
      title: "Student AI OS",
      description:
        "Intelligent academic, productivity and career management platform.",
      technologies: [
        "React",
        "FastAPI",
        "PostgreSQL",
      ],
      status: "in_progress",
      progress: 60,
      githubUrl: "",
      liveUrl: "",
    },
    {
      id: 2,
      title: "Movie Recommendation System",
      description:
        "Machine learning based recommendation system.",
      technologies: ["Python", "Pandas", "ML"],
      status: "completed",
      progress: 100,
      githubUrl: "",
      liveUrl: "",
    },
    {
      id: 3,
      title: "Portfolio Website",
      description:
        "Personal developer portfolio.",
      technologies: ["HTML", "CSS", "JavaScript"],
      status: "completed",
      progress: 100,
      githubUrl: "",
      liveUrl: "",
    },
    {
      id: 4,
      title: "Task Management API",
      description:
        "REST API for task management.",
      technologies: ["Python", "FastAPI", "SQL"],
      status: "completed",
      progress: 100,
      githubUrl: "",
      liveUrl: "",
    },
  ],

  applications: [
    {
      id: 1,
      company: "Sample Company A",
      role: "Software Engineer Intern",
      type: "internship",
      status: "applied",
      appliedDate: relativeDate(-1),
    },
    {
      id: 2,
      company: "Sample Company B",
      role: "Backend Developer Intern",
      type: "internship",
      status: "assessment",
      appliedDate: relativeDate(-3),
    },
    {
      id: 3,
      company: "Sample Company C",
      role: "Software Developer Intern",
      type: "internship",
      status: "interview",
      appliedDate: relativeDate(-5),
    },
    {
      id: 4,
      company: "Sample Company D",
      role: "Python Developer Intern",
      type: "internship",
      status: "rejected",
      appliedDate: relativeDate(-8),
    },
    {
      id: 5,
      company: "Sample Company E",
      role: "Full Stack Developer Intern",
      type: "internship",
      status: "applied",
      appliedDate: relativeDate(-2),
    },
  ],

  resumes: [],
  interviews: [],
  roadmaps: [],
};
