
import {
  MAX_RESUME_SIZE,
} from "../constants/resumeOptions";

export function validateResumeFile(file) {
  if (!file) {
    throw new Error("Select a resume file");
  }

  if (
    !file.name.toLowerCase().endsWith(".pdf") ||
    (file.type && file.type !== "application/pdf")
  ) {
    throw new Error("Only PDF resumes are supported");
  }

  if (file.size > MAX_RESUME_SIZE) {
    throw new Error("Resume size cannot exceed 5 MB");
  }

  if (file.size === 0) {
    throw new Error("The selected file is empty");
  }

  return true;
}

export function formatResumeFileSize(bytes = 0) {
  if (bytes < 1024) return `${bytes} B`;

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function getResumeAnalysis(resume) {
  if (!resume || resume.source === "upload") {
    return {
      score: null,
      checks: [],
      passed: 0,
      total: 0,
    };
  }

  const personal = resume.personalInfo || {};

  const projects = resume.projects || [];
  const experience = resume.experience || [];
  const achievements = resume.achievements || [];

  const descriptions = [
    ...projects,
    ...experience,
    ...achievements,
  ].map((item) => item.description || "");

  const checks = [
    {
      label: "Full name added",
      passed: Boolean(personal.fullName?.trim()),
      weight: 10,
    },
    {
      label: "Valid contact email",
      passed: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        personal.email || ""
      ),
      weight: 10,
    },
    {
      label: "Phone number added",
      passed: Boolean(personal.phone?.trim()),
      weight: 5,
    },
    {
      label: "Education section included",
      passed: Boolean(resume.education?.length),
      weight: 15,
    },
    {
      label: "At least five technical skills",
      passed: (resume.skills || []).length >= 5,
      weight: 15,
    },
    {
      label: "At least two projects",
      passed: projects.length >= 2,
      weight: 20,
    },
    {
      label: "Experience or achievements included",
      passed: experience.length > 0 ||
        achievements.length > 0,
      weight: 10,
    },
    {
      label: "Professional profile link added",
      passed: Boolean(
        personal.linkedin ||
        personal.github ||
        personal.portfolio
      ),
      weight: 5,
    },
    {
      label: "Measurable results mentioned",
      passed: descriptions.some(
        (description) =>
          /\d+\s*(%|users|seconds|minutes|hours|requests|ms|x\b)/i
            .test(description)
      ),
      weight: 10,
    },
  ];

  return {
    score: checks.reduce(
      (sum, check) =>
        sum + (check.passed ? check.weight : 0),
      0
    ),

    checks,

    passed: checks.filter(
      (check) => check.passed
    ).length,

    total: checks.length,
  };
}

export function getResumeStatistics(resumes = []) {
  const primary = resumes.find(
    (resume) => resume.isPrimary
  );

  const builtResumes = resumes.filter(
    (resume) => resume.source === "builder"
  );

  const analyzedResume =
    primary?.source === "builder"
      ? primary
      : builtResumes[0];

  const analysis = getResumeAnalysis(analyzedResume);

  return {
    total: resumes.length,

    primary: primary || null,

    uploaded: resumes.filter(
      (resume) => resume.source === "upload"
    ).length,

    built: builtResumes.length,

    completeness: analysis.score,

    passedChecks: analysis.passed,

    totalChecks: analysis.total,
  };
}

export function sortResumes(resumes = []) {
  return [...resumes].sort(
    (a, b) =>
      Number(b.isPrimary) - Number(a.isPrimary) ||
      (b.updatedAt || "").localeCompare(
        a.updatedAt || ""
      )
  );
}

export function importCareerSkills(skills = []) {
  return [
    ...new Set(
      skills.map((skill) => skill.name)
        .filter(Boolean)
    ),
  ];
}

export function importCareerProjects(projects = []) {
  return projects.map((project) => ({
    id: crypto.randomUUID(),
    title: project.title,
    subtitle: (
      project.techStack ||
      project.technologies ||
      []
    ).join(", "),
    period: "",
    description: project.description || "",
  }));
}
