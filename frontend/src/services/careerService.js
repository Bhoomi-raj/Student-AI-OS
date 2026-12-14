import * as mock from "./careerMockService";
import * as api from "./careerApiService";
import * as skills from "./careerSkillService";
import * as projects from "./careerProjectService";
import * as roadmaps from "./careerRoadmapService";

import {
  mapCareerGoal,
  mapResource,
} from "../utils/careerMappers";

// Retain existing modules without backend support.

export * from "./careerMockService";

// SKILLS

export {
  getSkills,
  createSkill,
  updateSkill,
  deleteSkill,
  getSkillCatalogue,
} from "./careerSkillService";

// PROJECTS

export {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
  toggleFeaturedProject,
} from "./careerProjectService";

// ROADMAPS

export {
  getCareerRoadmaps,
  createCareerRoadmap,
  updateCareerRoadmapStatus,
  updateRoadmapMilestone,
  deleteCareerRoadmap,
} from "./careerRoadmapService";

// Disable unsupported project milestone operations.

function unsupportedMilestone() {
  throw new Error(
    "Project milestone persistence is not available in this version"
  );
}

export const createProjectMilestone =
  unsupportedMilestone;

export const toggleProjectMilestone =
  unsupportedMilestone;

export const deleteProjectMilestone =
  unsupportedMilestone;

// CAREER GOALS

export async function getCareerGoals() {
  const data = await api.getCareerGoals();

  return data.map(mapCareerGoal);
}

export async function getResources() {
  const data = await api.getResources();

  return data.map(mapResource);
}

export {
  createCareerGoal,
  updateCareerGoal,
  deleteCareerGoal,
  updateCareerGoalStatus,
  createResource,
  updateResource,
  deleteResource,
  getCareerDashboard,
  getCareerAnalytics,
  getSkillGap,
  getCareerReadiness,
  getCareerDeadlines,
} from "./careerApiService";

// UNIFIED CAREER DATA

export async function getCareerData() {
  const [
    existingData,
    studentSkills,
    studentProjects,
    studentRoadmaps,
    careerGoals,
    resources,
    dashboard,
    skillGap,
    readiness,
  ] = await Promise.all([
    mock.getCareerData(),
    skills.getSkills(),
    projects.getProjects(),
    roadmaps.getCareerRoadmaps(),
    getCareerGoals(),
    getResources(),
    api.getCareerDashboard(),
    api.getSkillGap(),
    api.getCareerReadiness(),
  ]);

  return {
    ...existingData,

    skills: studentSkills,
    projects: studentProjects,
    roadmaps: studentRoadmaps,

    careerGoals,
    resources,

    dashboard,
    skillGap,
    readiness,

    dataSources: {
      skills: "backend",
      projects: "backend",
      roadmaps: "backend",
      careerGoals: "backend",
      resources: "backend",
      analytics: "backend",

      dsa: "demo",
      applications: "demo",
      resumes: "demo",
      interviews: "demo",
    },
  };
}