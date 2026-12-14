import {
  careerRoles,
  milestoneStatuses,
} from "../constants/roadmapOptions";

import {
  generateRoadmapPhases,
  getRoadmapProgress,
  addRoadmapDays,
} from "../utils/roadmapUtils";
import {
  interviewQuestions,
} from "../data/mock/interviewQuestions";

import {
  preparationStatuses,
  interviewCategories,
  interviewDifficulties,
} from "../constants/interviewOptions";

import {
  calculateInterviewScore,
} from "../utils/interviewUtils";
import {
  initialResumeForm,
  resumeTypes,
  resumeSections,
} from "../constants/resumeOptions";

import {
  validateResumeFile,
} from "../utils/resumeUtils";
import {
  applicationStatuses,
  applicationTypes,
  workModes,
  applicationSources,
} from "../constants/applicationOptions";
import {
  projectCategories,
  projectStatuses,
} from "../constants/projectOptions";

import {
  getProjectProgress,
} from "../utils/projectUtils";
import {
  dsaPlatforms,
  dsaDifficulties,
  dsaStatuses,
  dsaTopics,
} from "../constants/dsaOptions";

import {
  getLocalDate,
  isValidDate,
} from "../utils/attendanceUtils";
import { careerData } from "../data/mock/career";

import {
  skillCategories,
} from "../constants/skillOptions";

let mockDatabase = structuredClone(careerData);

mockDatabase.skills ??= [];

mockDatabase.projects ??= [];
mockDatabase.applications ??= [];
mockDatabase.interviewQuestions ??=
  structuredClone(interviewQuestions);

mockDatabase.interviews ??= [];
mockDatabase.roadmaps ??= [];

let nextRoadmapId =
  Math.max(
    0,
    ...mockDatabase.roadmaps.map(
      (item) => Number(item.id) || 0
    )
  ) + 1;
let nextInterviewId =
  Math.max(
    0,
    ...mockDatabase.interviews.map(
      (item) => Number(item.id) || 0
    )
  ) + 1;
mockDatabase.applications =
  mockDatabase.applications.map((item) => ({
    ...item,

    company: item.company || item.companyName || "",
    role: item.role || item.position || item.title || "",

    type: item.type || "internship",
    location: item.location || "",
    workMode: item.workMode || "onsite",
    compensation: item.compensation || "",
    source: item.source || "other",

    status: applicationStatuses.some(
      (status) => status.value === item.status
    ) ? item.status : "saved",

    applicationUrl: item.applicationUrl || item.url || "",
    appliedDate: item.appliedDate || "",
    deadline: item.deadline || "",
    interviewDate: item.interviewDate || "",
    followUpDate: item.followUpDate || "",
    recruiterName: item.recruiterName || "",
    recruiterEmail: item.recruiterEmail || "",
    notes: item.notes || "",
  }));

let nextApplicationId =
  Math.max(
    0,
    ...mockDatabase.applications.map(
      (item) => item.id
    )
  ) + 1;
mockDatabase.projects = mockDatabase.projects.map(
  (project) => ({
    ...project,
    title: project.title || project.name || "Untitled Project",
    description: project.description || "",
    category: projectCategories.some(
      (item) => item.value === project.category
    ) ? project.category : "other",

    techStack: Array.isArray(project.techStack)
      ? project.techStack
      : Array.isArray(project.technologies)
      ? project.technologies
      : [],

    githubUrl: project.githubUrl || "",
    liveUrl: project.liveUrl || "",
    startDate: project.startDate || "",
    endDate: project.endDate || "",
    featured: Boolean(project.featured),
    milestones: Array.isArray(project.milestones)
      ? project.milestones
      : [],
  })
);

let nextProjectId =
  Math.max(
    0,
    ...mockDatabase.projects.map(
      (project) => project.id
    )
  ) + 1;

mockDatabase.dsa ??= {
  baseline: { easy: 0, medium: 0, hard: 0 },
  problems: [],
  topics: [],
};

mockDatabase.dsa.problems ??= [];
mockDatabase.dsa.topics ??= [];

let nextProblemId =
  Math.max(
    0,
    ...mockDatabase.dsa.problems.map(
      (problem) => problem.id
    )
  ) + 1;

let nextTopicId =
  Math.max(
    0,
    ...mockDatabase.dsa.topics.map(
      (topic) => topic.id
    )
  ) + 1;
let nextSkillId =
  Math.max(
    0,
    ...mockDatabase.skills.map((skill) => skill.id)
  ) + 1;

function delay(ms = 300) {
  return new Promise((resolve) =>
    setTimeout(resolve, ms)
  );
}

export async function getCareerData() {
  await delay();

  return structuredClone(mockDatabase);
}

function validateSkill(payload, excludedId = null) {
  if (!payload.name?.trim()) {
    throw new Error("Skill name is required");
  }

  if (payload.name.trim().length > 100) {
    throw new Error("Skill name is too long");
  }

  if (
    !skillCategories.some(
      (item) => item.value === payload.category
    )
  ) {
    throw new Error("Invalid skill category");
  }

  const proficiency = Number(payload.proficiency);
  const target = Number(payload.targetProficiency);

  if (
    payload.proficiency === "" ||
    payload.proficiency == null ||
    !Number.isInteger(proficiency) ||
    proficiency < 0 ||
    proficiency > 100
  ) {
    throw new Error(
      "Proficiency must be between 0 and 100"
    );
  }

  if (
    payload.targetProficiency === "" ||
    payload.targetProficiency == null ||
    !Number.isInteger(target) ||
    target < 1 ||
    target > 100
  ) {
    throw new Error(
      "Target proficiency must be between 1 and 100"
    );
  }

  const duplicate = mockDatabase.skills.some(
    (skill) =>
      skill.id !== excludedId &&
      skill.name.trim().toLowerCase() ===
        payload.name.trim().toLowerCase()
  );

  if (duplicate) {
    throw new Error("This skill already exists");
  }
}

function normalizeSkill(payload) {
  return {
    name: payload.name.trim(),
    category: payload.category,
    proficiency: Number(payload.proficiency),
    targetProficiency: Number(
      payload.targetProficiency
    ),
    description: payload.description?.trim() || "",
  };
}

export async function getSkills() {
  await delay();

  return structuredClone(mockDatabase.skills);
}

export async function createSkill(payload) {
  await delay();

  validateSkill(payload);

  const skill = {
    id: nextSkillId++,
    ...normalizeSkill(payload),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  mockDatabase.skills.push(skill);

  return structuredClone(skill);
}

export async function updateSkill(skillId, payload) {
  await delay();

  const index = mockDatabase.skills.findIndex(
    (skill) => skill.id === skillId
  );

  if (index === -1) {
    throw new Error("Skill not found");
  }

  const existing = mockDatabase.skills[index];

  const merged = {
    ...existing,
    ...payload,
  };

  validateSkill(merged, skillId);

  const updated = {
    ...existing,
    ...normalizeSkill(merged),
    updatedAt: new Date().toISOString(),
  };

  mockDatabase.skills[index] = updated;

  return structuredClone(updated);
}

export async function deleteSkill(skillId) {
  await delay();

  const index = mockDatabase.skills.findIndex(
    (skill) => skill.id === skillId
  );

  if (index === -1) {
    throw new Error("Skill not found");
  }

  mockDatabase.skills.splice(index, 1);

  return { success: true };
}

function normalizeProblemUrl(value) {
  const raw = value?.trim() || "";

  if (!raw) return "";

  let url;

  try {
    url = new URL(raw);
  } catch {
    throw new Error("Enter a valid problem URL");
  }

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("Only HTTP and HTTPS URLs are allowed");
  }

  url.hash = "";
  url.search = "";

  return url.href.replace(/\/+$/, "");
}

function validateDSAProblem(payload, excludedId = null) {
  if (!payload.title?.trim()) {
    throw new Error("Problem title is required");
  }

  if (payload.title.trim().length > 200) {
    throw new Error("Problem title is too long");
  }

  if (!dsaPlatforms.some(
    (item) => item.value === payload.platform
  )) {
    throw new Error("Invalid platform");
  }

  if (!dsaDifficulties.some(
    (item) => item.value === payload.difficulty
  )) {
    throw new Error("Invalid difficulty");
  }

  if (!dsaStatuses.some(
    (item) => item.value === payload.status
  )) {
    throw new Error("Invalid problem status");
  }

  if (!dsaTopics.includes(payload.topic)) {
    throw new Error("Invalid DSA topic");
  }

  if (
    !isValidDate(payload.date) ||
    payload.date > getLocalDate()
  ) {
    throw new Error("Enter a valid date that is not in the future");
  }

  const url = normalizeProblemUrl(payload.url);

  const duplicate = mockDatabase.dsa.problems.some(
    (problem) =>
      problem.id !== excludedId &&
      (
        (url && problem.url === url) ||
        (
          problem.platform === payload.platform &&
          problem.title.trim().toLowerCase() ===
            payload.title.trim().toLowerCase()
        )
      )
  );

  if (duplicate) {
    throw new Error("This problem is already logged");
  }
}

function normalizeDSAProblem(payload) {
  return {
    title: payload.title.trim(),
    platform: payload.platform,
    difficulty: payload.difficulty,
    topic: payload.topic,
    status: payload.status,
    date: payload.date,
    url: normalizeProblemUrl(payload.url),
    notes: payload.notes?.trim() || "",
    bookmarked: Boolean(payload.bookmarked),
    needsRevision: Boolean(payload.needsRevision),
  };
}

function ensureDSATopic(name) {
  const exists = mockDatabase.dsa.topics.some(
    (topic) => topic.name === name
  );

  if (!exists) {
    mockDatabase.dsa.topics.push({
      id: nextTopicId++,
      name,
      progress: 0,
    });
  }
}

export async function getDSAProblems() {
  await delay();

  return structuredClone(mockDatabase.dsa.problems);
}

export async function createDSAProblem(payload) {
  await delay();

  validateDSAProblem(payload);

  const problem = {
    id: nextProblemId++,
    ...normalizeDSAProblem(payload),

    solvedDate:
      payload.status === "solved"
        ? payload.date
        : null,

    createdAt: new Date().toISOString(),
  };

  mockDatabase.dsa.problems.push(problem);

  ensureDSATopic(problem.topic);

  return structuredClone(problem);
}

export async function updateDSAProblem(problemId, payload) {
  await delay();

  const index = mockDatabase.dsa.problems.findIndex(
    (problem) => problem.id === problemId
  );

  if (index === -1) {
    throw new Error("Problem not found");
  }

  const existing = mockDatabase.dsa.problems[index];

  const merged = {
    ...existing,
    ...payload,
  };

  validateDSAProblem(merged, problemId);

  const updated = {
    ...existing,
    ...normalizeDSAProblem(merged),

    solvedDate:
      merged.status !== "solved"
        ? null
        : existing.status === "solved"
        ? existing.solvedDate || merged.date
        : getLocalDate(),

    updatedAt: new Date().toISOString(),
  };

  mockDatabase.dsa.problems[index] = updated;

  ensureDSATopic(updated.topic);

  return structuredClone(updated);
}

export async function deleteDSAProblem(problemId) {
  await delay();

  const index = mockDatabase.dsa.problems.findIndex(
    (problem) => problem.id === problemId
  );

  if (index === -1) {
    throw new Error("Problem not found");
  }

  mockDatabase.dsa.problems.splice(index, 1);

  return { success: true };
}

export async function toggleDSABookmark(problemId) {
  await delay();

  const problem = mockDatabase.dsa.problems.find(
    (item) => item.id === problemId
  );

  if (!problem) {
    throw new Error("Problem not found");
  }

  problem.bookmarked = !problem.bookmarked;

  return structuredClone(problem);
}

export async function toggleDSARevision(problemId) {
  await delay();

  const problem = mockDatabase.dsa.problems.find(
    (item) => item.id === problemId
  );

  if (!problem) {
    throw new Error("Problem not found");
  }

  problem.needsRevision = !problem.needsRevision;

  return structuredClone(problem);
}

export async function updateDSATarget(value) {
  await delay();

  const target = Number(value);

  if (
    !Number.isInteger(target) ||
    target < 1 ||
    target > 100000
  ) {
    throw new Error("Target must be between 1 and 100000");
  }

  mockDatabase.settings.targetDSAProblems = target;

  return structuredClone(mockDatabase.settings);
}

export async function updateDSATopicProgress(topicId, value) {
  await delay();

  const topic = mockDatabase.dsa.topics.find(
    (item) => item.id === topicId
  );

  if (!topic) {
    throw new Error("Topic not found");
  }

  const progress = Number(value);

  if (
    value === "" ||
    value == null ||
    !Number.isInteger(progress) ||
    progress < 0 ||
    progress > 100
  ) {
    throw new Error("Topic progress must be between 0 and 100");
  }

  topic.progress = progress;

  return structuredClone(topic);
}

function normalizeProjectUrl(value) {
  const raw = value?.trim() || "";

  if (!raw) return "";

  let url;

  try {
    url = new URL(raw);
  } catch {
    throw new Error("Enter a valid URL");
  }

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("Only HTTP and HTTPS URLs are allowed");
  }

  return url.href;
}

function validateProject(payload, excludedId = null) {
  if (!payload.title?.trim()) {
    throw new Error("Project title is required");
  }

  if (payload.title.trim().length > 150) {
    throw new Error("Project title is too long");
  }

  if (!projectCategories.some(
    (item) => item.value === payload.category
  )) {
    throw new Error("Invalid project category");
  }

  if (!projectStatuses.some(
    (item) => item.value === payload.status
  )) {
    throw new Error("Invalid project status");
  }

  if (
    payload.startDate &&
    !isValidDate(payload.startDate)
  ) {
    throw new Error("Invalid start date");
  }

  if (
    payload.endDate &&
    !isValidDate(payload.endDate)
  ) {
    throw new Error("Invalid end date");
  }

  if (
    payload.startDate &&
    payload.endDate &&
    payload.endDate < payload.startDate
  ) {
    throw new Error("End date cannot precede start date");
  }

  const progress = Number(payload.progress);

  if (
    !Number.isFinite(progress) ||
    progress < 0 ||
    progress > 100
  ) {
    throw new Error("Progress must be between 0 and 100");
  }

  if (!Array.isArray(payload.techStack)) {
    throw new Error("Invalid technology stack");
  }

  normalizeProjectUrl(payload.githubUrl);
  normalizeProjectUrl(payload.liveUrl);

  const duplicate = mockDatabase.projects.some(
    (project) =>
      project.id !== excludedId &&
      project.title.trim().toLowerCase() ===
        payload.title.trim().toLowerCase()
  );

  if (duplicate) {
    throw new Error("This project already exists");
  }

  const milestones = payload.milestones || [];

  if (
    payload.status === "completed" &&
    milestones.some((milestone) => !milestone.completed)
  ) {
    throw new Error(
      "Complete all milestones before marking the project completed"
    );
  }
}

function normalizeProject(payload) {
  const techStack = [
    ...new Map(
      payload.techStack
        .map((tech) => String(tech).trim())
        .filter(Boolean)
        .map((tech) => [tech.toLowerCase(), tech])
    ).values(),
  ];

  return {
    title: payload.title.trim(),
    description: payload.description?.trim() || "",
    category: payload.category,
    status: payload.status,
    techStack,
    githubUrl: normalizeProjectUrl(payload.githubUrl),
    liveUrl: normalizeProjectUrl(payload.liveUrl),
    startDate: payload.startDate || "",
    endDate: payload.endDate || "",
    featured: Boolean(payload.featured),
    progress: Number(payload.progress),
  };
}

function synchronizeProject(project) {
  project.progress = getProjectProgress(project);

  if (
    project.milestones.length &&
    project.milestones.some(
      (milestone) => !milestone.completed
    ) &&
    project.status === "completed"
  ) {
    project.status = "in_progress";
  }

  if (
    project.status === "completed" &&
    !project.endDate
  ) {
    project.endDate = getLocalDate();
  }

  project.updatedAt = new Date().toISOString();

  return project;
}

function findPortfolioProject(projectId) {
  const project = mockDatabase.projects.find(
    (item) => item.id === projectId
  );

  if (!project) {
    throw new Error("Project not found");
  }

  return project;
}

export async function getProjects() {
  await delay();

  return structuredClone(mockDatabase.projects);
}

export async function createProject(payload) {
  await delay();

  validateProject({
    ...payload,
    milestones: [],
  });

  const project = {
    id: nextProjectId++,
    ...normalizeProject(payload),
    milestones: [],
    createdAt: new Date().toISOString(),
  };

  synchronizeProject(project);

  mockDatabase.projects.push(project);

  return structuredClone(project);
}

export async function updateProject(projectId, payload) {
  await delay();

  const project = findPortfolioProject(projectId);

  const merged = {
    ...project,
    ...payload,
    milestones: project.milestones,
  };

  validateProject(merged, projectId);

  Object.assign(
    project,
    normalizeProject(merged)
  );

  synchronizeProject(project);

  return structuredClone(project);
}

export async function deleteProject(projectId) {
  await delay();

  const index = mockDatabase.projects.findIndex(
    (project) => project.id === projectId
  );

  if (index === -1) {
    throw new Error("Project not found");
  }

  mockDatabase.projects.splice(index, 1);

  return { success: true };
}

export async function toggleFeaturedProject(projectId) {
  await delay();

  const project = findPortfolioProject(projectId);

  project.featured = !project.featured;

  project.updatedAt = new Date().toISOString();

  return structuredClone(project);
}

export async function createProjectMilestone(
  projectId,
  title
) {
  await delay();

  const project = findPortfolioProject(projectId);

  const name = title?.trim();

  if (!name || name.length > 150) {
    throw new Error("Enter a valid milestone title");
  }

  if (project.milestones.some(
    (milestone) =>
      milestone.title.toLowerCase() ===
        name.toLowerCase()
  )) {
    throw new Error("This milestone already exists");
  }

  const milestone = {
    id: crypto.randomUUID(),
    title: name,
    completed: false,
    completedAt: null,
    createdAt: new Date().toISOString(),
  };

  project.milestones.push(milestone);

  synchronizeProject(project);

  return structuredClone(project);
}

export async function toggleProjectMilestone(
  projectId,
  milestoneId
) {
  await delay();

  const project = findPortfolioProject(projectId);

  const milestone = project.milestones.find(
    (item) => item.id === milestoneId
  );

  if (!milestone) {
    throw new Error("Milestone not found");
  }

  milestone.completed = !milestone.completed;

  milestone.completedAt = milestone.completed
    ? new Date().toISOString()
    : null;

  synchronizeProject(project);

  return structuredClone(project);
}

export async function deleteProjectMilestone(
  projectId,
  milestoneId
) {
  await delay();

  const project = findPortfolioProject(projectId);

  const index = project.milestones.findIndex(
    (milestone) => milestone.id === milestoneId
  );

  if (index === -1) {
    throw new Error("Milestone not found");
  }

  project.milestones.splice(index, 1);

  synchronizeProject(project);

  return structuredClone(project);
}

function normalizeApplicationUrl(value) {
  const raw = value?.trim() || "";

  if (!raw) return "";

  let url;

  try {
    url = new URL(raw);
  } catch {
    throw new Error("Enter a valid application URL");
  }

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("Invalid URL protocol");
  }

  return url.href;
}

function validateApplication(payload) {
  if (!payload.company?.trim()) {
    throw new Error("Company name is required");
  }

  if (!payload.role?.trim()) {
    throw new Error("Job role is required");
  }

  if (
    payload.company.trim().length > 150 ||
    payload.role.trim().length > 150
  ) {
    throw new Error("Company or role name is too long");
  }

  const options = [
    [applicationStatuses, payload.status],
    [applicationTypes, payload.type],
    [workModes, payload.workMode],
    [applicationSources, payload.source],
  ];

  for (const [items, value] of options) {
    if (!items.some((item) => item.value === value)) {
      throw new Error("Invalid application option");
    }
  }

  for (const field of [
    "appliedDate",
    "deadline",
    "interviewDate",
    "followUpDate",
  ]) {
    if (payload[field] && !isValidDate(payload[field])) {
      throw new Error(`Invalid ${field}`);
    }
  }

  if (
    payload.appliedDate &&
    payload.appliedDate > getLocalDate()
  ) {
    throw new Error("Applied date cannot be in the future");
  }

  if (
    payload.interviewDate &&
    payload.appliedDate &&
    payload.interviewDate < payload.appliedDate
  ) {
    throw new Error(
      "Interview cannot precede the application date"
    );
  }

  if (
    payload.recruiterEmail &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      payload.recruiterEmail.trim()
    )
  ) {
    throw new Error("Invalid recruiter email");
  }

  normalizeApplicationUrl(payload.applicationUrl);
}

function normalizeApplication(payload) {
  const requiresAppliedDate = [
    "applied",
    "assessment",
    "interview",
    "offer",
    "accepted",
  ].includes(payload.status);

  return {
    company: payload.company.trim(),
    role: payload.role.trim(),
    type: payload.type,
    location: payload.location?.trim() || "",
    workMode: payload.workMode,
    compensation: payload.compensation?.trim() || "",
    source: payload.source,
    status: payload.status,

    applicationUrl:
      normalizeApplicationUrl(payload.applicationUrl),

    appliedDate:
      payload.appliedDate ||
      (requiresAppliedDate ? getLocalDate() : ""),

    deadline: payload.deadline || "",
    interviewDate: payload.interviewDate || "",
    followUpDate: payload.followUpDate || "",
    recruiterName: payload.recruiterName?.trim() || "",
    recruiterEmail: payload.recruiterEmail?.trim() || "",
    notes: payload.notes?.trim() || "",
  };
}

export async function getApplications() {
  await delay();

  return structuredClone(mockDatabase.applications);
}

export async function createApplication(payload) {
  await delay();

  validateApplication(payload);

  const normalized = normalizeApplication(payload);

  validateApplication(normalized);

  const application = {
    id: nextApplicationId++,
    ...normalized,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  mockDatabase.applications.push(application);

  return structuredClone(application);
}

export async function updateApplication(id, payload) {
  await delay();

  const index = mockDatabase.applications.findIndex(
    (item) => item.id === id
  );

  if (index === -1) {
    throw new Error("Application not found");
  }

  const existing = mockDatabase.applications[index];

  const merged = {
    ...existing,
    ...payload,
  };

  validateApplication(merged);

  const normalized = normalizeApplication(merged);

  validateApplication(normalized);

  const updated = {
    ...existing,
    ...normalized,
    updatedAt: new Date().toISOString(),
  };

  mockDatabase.applications[index] = updated;

  return structuredClone(updated);
}

export async function updateApplicationStatus(id, status) {
  return updateApplication(id, { status });
}

export async function deleteApplication(id) {
  await delay();

  const index = mockDatabase.applications.findIndex(
    (item) => item.id === id
  );

  if (index === -1) {
    throw new Error("Application not found");
  }

  mockDatabase.applications.splice(index, 1);

  return { success: true };
}

function validateResume(payload) {
  if (!payload.title?.trim()) {
    throw new Error("Resume title is required");
  }

  if (payload.title.trim().length > 150) {
    throw new Error("Resume title is too long");
  }

  if (!resumeTypes.some(
    (item) => item.value === payload.type
  )) {
    throw new Error("Invalid resume type");
  }

  if (!["builder", "upload"].includes(payload.source)) {
    throw new Error("Invalid resume source");
  }

  if (payload.source === "builder") {
    const personal = payload.personalInfo || {};

    if (
      personal.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        personal.email.trim()
      )
    ) {
      throw new Error("Invalid email address");
    }

    if (!Array.isArray(payload.skills)) {
      throw new Error("Invalid skills");
    }

    for (const section of resumeSections) {
      if (!Array.isArray(payload[section.key])) {
        throw new Error(`Invalid ${section.label} section`);
      }
    }
  }
}

function normalizeResume(payload) {
  const result = {
    title: payload.title.trim(),
    targetRole: payload.targetRole?.trim() || "",
    type: payload.type,
    source: payload.source,
    personalInfo: {
      ...initialResumeForm.personalInfo,
      ...(payload.personalInfo || {}),
    },
    summary: payload.summary?.trim() || "",
    skills: [
      ...new Set(
        (payload.skills || [])
          .map((skill) => String(skill).trim())
          .filter(Boolean)
      ),
    ],
  };

  for (const section of resumeSections) {
    result[section.key] = (
      payload[section.key] || []
    ).map((item) => ({
      id: item.id || crypto.randomUUID(),
      title: item.title?.trim() || "",
      subtitle: item.subtitle?.trim() || "",
      period: item.period?.trim() || "",
      description: item.description?.trim() || "",
    })).filter((item) => item.title);
  }

  return result;
}

function findResume(resumeId) {
  const resume = mockDatabase.resumes.find(
    (item) => item.id === resumeId
  );

  if (!resume) {
    throw new Error("Resume not found");
  }

  return resume;
}

export async function getResumes() {
  await delay();

  return structuredClone(mockDatabase.resumes);
}

export async function createResume(payload) {
  await delay();

  const merged = {
    ...structuredClone(initialResumeForm),
    ...payload,
    source: "builder",
  };

  validateResume(merged);

  const resume = {
    id: nextResumeId++,
    ...normalizeResume(merged),
    version: 1,
    isPrimary: mockDatabase.resumes.length === 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  mockDatabase.resumes.push(resume);

  return structuredClone(resume);
}

export async function uploadResume(payload, file) {
  await delay();

  validateResumeFile(file);

  const merged = {
    ...structuredClone(initialResumeForm),
    ...payload,
    source: "upload",
  };

  validateResume(merged);

  const resume = {
    id: nextResumeId++,
    ...normalizeResume(merged),
    fileName: file.name,
    fileSize: file.size,
    version: 1,
    isPrimary: mockDatabase.resumes.length === 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  resumeFiles.set(resume.id, file);

  mockDatabase.resumes.push(resume);

  return structuredClone(resume);
}

export async function updateResume(resumeId, payload) {
  await delay();

  const resume = findResume(resumeId);

  if (resume.source !== "builder") {
    throw new Error(
      "Uploaded PDFs cannot be edited in the builder"
    );
  }

  const merged = {
    ...resume,
    ...payload,
    source: resume.source,
  };

  validateResume(merged);

  Object.assign(
    resume,
    normalizeResume(merged),
    {
      version: (resume.version || 1) + 1,
      updatedAt: new Date().toISOString(),
    }
  );

  return structuredClone(resume);
}

export async function duplicateResume(resumeId) {
  await delay();

  const original = findResume(resumeId);

  const copy = {
    ...structuredClone(original),
    id: nextResumeId++,
    title: `${original.title.slice(0, 143)} (Copy)`,
    version: 1,
    isPrimary: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  if (original.source === "upload") {
    const file = resumeFiles.get(original.id);

    if (!file) {
      throw new Error("Original PDF is unavailable");
    }

    resumeFiles.set(copy.id, file);
  }

  mockDatabase.resumes.push(copy);

  return structuredClone(copy);
}

export async function setPrimaryResume(resumeId) {
  await delay();

  findResume(resumeId);

  mockDatabase.resumes.forEach((resume) => {
    resume.isPrimary = resume.id === resumeId;
  });

  return structuredClone(findResume(resumeId));
}

export async function deleteResume(resumeId) {
  await delay();

  const resume = findResume(resumeId);

  mockDatabase.resumes =
    mockDatabase.resumes.filter(
      (item) => item.id !== resumeId
    );

  resumeFiles.delete(resumeId);

  if (
    resume.isPrimary &&
    mockDatabase.resumes.length
  ) {
    mockDatabase.resumes[0].isPrimary = true;
  }

  return { success: true };
}

export async function getResumeFile(resumeId) {
  await delay(100);

  const resume = findResume(resumeId);

  if (resume.source !== "upload") {
    throw new Error("This resume was created in the builder");
  }

  const file = resumeFiles.get(resumeId);

  if (!file) {
    throw new Error("Resume file is unavailable");
  }

  return file;
}

function findInterviewQuestion(id) {
  const question = mockDatabase.interviewQuestions.find(
    (item) => item.id === id
  );

  if (!question) {
    throw new Error("Interview question not found");
  }

  return question;
}

export async function getInterviewQuestions() {
  await delay();

  return structuredClone(
    mockDatabase.interviewQuestions
  );
}

export async function updateInterviewQuestionStatus(
  id,
  status
) {
  await delay();

  if (!preparationStatuses.some(
    (item) => item.value === status
  )) {
    throw new Error("Invalid preparation status");
  }

  const question = findInterviewQuestion(id);

  question.status = status;
  question.updatedAt = new Date().toISOString();

  return structuredClone(question);
}

export async function toggleInterviewBookmark(id) {
  await delay();

  const question = findInterviewQuestion(id);

  question.bookmarked = !question.bookmarked;

  return structuredClone(question);
}

export async function updateInterviewQuestionNotes(
  id,
  notes
) {
  await delay();

  if (typeof notes !== "string") {
    throw new Error("Invalid notes");
  }

  if (notes.length > 5000) {
    throw new Error("Notes are too long");
  }

  const question = findInterviewQuestion(id);

  question.notes = notes.trim();

  return structuredClone(question);
}

export async function createMockInterview(payload) {
  await delay();

  if (!payload.title?.trim()) {
    throw new Error("Interview title is required");
  }

  if (payload.title.trim().length > 150) {
    throw new Error("Interview title is too long");
  }

  if (
    payload.category !== "all" &&
    !interviewCategories.some(
      (item) => item.value === payload.category
    )
  ) {
    throw new Error("Invalid interview category");
  }

  if (
    payload.difficulty !== "all" &&
    !interviewDifficulties.some(
      (item) => item.value === payload.difficulty
    )
  ) {
    throw new Error("Invalid interview difficulty");
  }

  if (
    !Array.isArray(payload.answers) ||
    !payload.answers.length ||
    payload.answers.length > 20
  ) {
    throw new Error("Invalid interview answers");
  }

  const questionIds = new Set();

  const answers = payload.answers.map((item) => {
    const question = findInterviewQuestion(
      item.questionId
    );

    if (questionIds.has(question.id)) {
      throw new Error("Duplicate interview question");
    }

    questionIds.add(question.id);

    if (
      payload.category !== "all" &&
      question.category !== payload.category
    ) {
      throw new Error("Question category mismatch");
    }

    if (
      payload.difficulty !== "all" &&
      question.difficulty !== payload.difficulty
    ) {
      throw new Error("Question difficulty mismatch");
    }

    if (
      !Number.isInteger(item.rating) ||
      item.rating < 0 ||
      item.rating > 5
    ) {
      throw new Error("Invalid answer rating");
    }

    return {
      questionId: question.id,
      question: question.question,
      category: question.category,
      difficulty: question.difficulty,
      answer: String(item.answer || "").slice(0, 10000),
      rating: item.rating,
    };
  });

  const durationSeconds = Number(
    payload.durationSeconds
  );

  if (
    !Number.isFinite(durationSeconds) ||
    durationSeconds < 0
  ) {
    throw new Error("Invalid interview duration");
  }

  const interview = {
    id: nextInterviewId++,
    title: payload.title.trim(),
    category: payload.category,
    difficulty: payload.difficulty,
    questionCount: answers.length,
    answers,
    score: calculateInterviewScore(answers),
    durationSeconds: Math.round(durationSeconds),
    status: "completed",
    completedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  };

  mockDatabase.interviews.push(interview);

  return structuredClone(interview);
}

export async function getMockInterviews() {
  await delay();

  return structuredClone(mockDatabase.interviews);
}

export async function deleteMockInterview(id) {
  await delay();

  const index = mockDatabase.interviews.findIndex(
    (item) => item.id === id
  );

  if (index === -1) {
    throw new Error("Interview not found");
  }

  mockDatabase.interviews.splice(index, 1);

  return { success: true };
}

function findCareerRoadmap(id) {
  const roadmap = mockDatabase.roadmaps.find(
    (item) => item.id === id
  );

  if (!roadmap) {
    throw new Error("Career roadmap not found");
  }

  return roadmap;
}

function validateRoadmap(payload) {
  if (!payload.title?.trim()) {
    throw new Error("Roadmap title is required");
  }

  if (payload.title.trim().length > 150) {
    throw new Error("Roadmap title is too long");
  }

  if (!careerRoles.some(
    (item) => item.value === payload.role
  )) {
    throw new Error("Invalid career role");
  }

  if (!isValidDate(payload.startDate)) {
    throw new Error("Invalid start date");
  }

  const weeks = Number(payload.durationWeeks);
  const hours = Number(payload.dailyHours);

  if (
    !Number.isInteger(weeks) ||
    weeks < 4 ||
    weeks > 104
  ) {
    throw new Error(
      "Duration must be between 4 and 104 weeks"
    );
  }

  if (
    !Number.isFinite(hours) ||
    hours < 0.5 ||
    hours > 16
  ) {
    throw new Error(
      "Daily study hours must be between 0.5 and 16"
    );
  }
}

export async function getCareerRoadmaps() {
  await delay();

  return structuredClone(mockDatabase.roadmaps);
}

export async function createCareerRoadmap(payload) {
  await delay();

  validateRoadmap(payload);

  const durationWeeks = Number(
    payload.durationWeeks
  );

  const roadmap = {
    id: nextRoadmapId++,
    title: payload.title.trim(),
    role: payload.role,
    durationWeeks,
    dailyHours: Number(payload.dailyHours),
    startDate: payload.startDate,

    targetDate: addRoadmapDays(
      payload.startDate,
      durationWeeks * 7 - 1
    ),

    status: "active",
    phases: generateRoadmapPhases(payload),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    completedAt: null,
  };

  mockDatabase.roadmaps.push(roadmap);

  return structuredClone(roadmap);
}

export async function updateCareerRoadmapStatus(
  roadmapId,
  status
) {
  await delay();

  if (!["active", "paused"].includes(status)) {
    throw new Error("Invalid roadmap status");
  }

  const roadmap = findCareerRoadmap(roadmapId);

  if (getRoadmapProgress(roadmap) === 100) {
    throw new Error("This roadmap is completed");
  }

  roadmap.status = status;
  roadmap.updatedAt = new Date().toISOString();

  return structuredClone(roadmap);
}

export async function updateRoadmapMilestone(
  roadmapId,
  milestoneId,
  payload
) {
  await delay();

  const roadmap = findCareerRoadmap(roadmapId);

  const milestone = roadmap.phases
    .flatMap((phase) => phase.milestones)
    .find((item) => item.id === milestoneId);

  if (!milestone) {
    throw new Error("Milestone not found");
  }

  if (payload.status !== undefined) {
    if (!milestoneStatuses.some(
      (item) => item.value === payload.status
    )) {
      throw new Error("Invalid milestone status");
    }
  }

  if (payload.notes !== undefined) {
    if (
      typeof payload.notes !== "string" ||
      payload.notes.length > 5000
    ) {
      throw new Error("Invalid milestone notes");
    }
  }

  if (payload.status !== undefined) {
    milestone.status = payload.status;

    milestone.completedAt =
      payload.status === "completed"
        ? milestone.completedAt ||
          new Date().toISOString()
        : null;
  }

  if (payload.notes !== undefined) {
    milestone.notes = payload.notes.trim();
  }

  const progress = getRoadmapProgress(roadmap);

  if (progress === 100) {
    roadmap.status = "completed";

    roadmap.completedAt =
      roadmap.completedAt ||
      new Date().toISOString();
  } else {
    if (roadmap.status === "completed") {
      roadmap.status = "active";
    }

    roadmap.completedAt = null;
  }

  roadmap.updatedAt = new Date().toISOString();

  return structuredClone(roadmap);
}

export async function deleteCareerRoadmap(id) {
  await delay();

  const index = mockDatabase.roadmaps.findIndex(
    (item) => item.id === id
  );

  if (index === -1) {
    throw new Error("Roadmap not found");
  }

  mockDatabase.roadmaps.splice(index, 1);

  return { success: true };
}
