import apiClient, { getApiError } from "./apiClient";

const BASE_URL = "/api/v1";

async function request(method, path, data, params) {
  try {
    const response = await apiClient({
      method,
      url: `${BASE_URL}${path}`,
      data,
      params,
    });

    return response.data;
  } catch (error) {
    throw new Error(getApiError(error));
  }
}

// CAREER GOALS

export const getCareerGoals = () =>
  request("GET", "/career-goals");

export const createCareerGoal = (payload) =>
  request("POST", "/career-goals", payload);

export const updateCareerGoal = (id, payload) =>
  request("PATCH", `/career-goals/${id}`, payload);

export const deleteCareerGoal = (id) =>
  request("DELETE", `/career-goals/${id}`);

// SKILL CATALOGUE

export const getSkillCatalogue = () =>
  request("GET", "/skills");

// STUDENT SKILLS

export const getStudentSkills = () =>
  request("GET", "/student-skills");

export const createStudentSkill = (payload) =>
  request("POST", "/student-skills", payload);

export const updateStudentSkill = (id, payload) =>
  request("PATCH", `/student-skills/${id}`, payload);

export const deleteStudentSkill = (id) =>
  request("DELETE", `/student-skills/${id}`);

// PROJECTS

export const getProjects = () =>
  request("GET", "/projects");

export const createProject = (payload) =>
  request("POST", "/projects", payload);

export const updateProject = (id, payload) =>
  request("PATCH", `/projects/${id}`, payload);

export const deleteProject = (id) =>
  request("DELETE", `/projects/${id}`);

// ROADMAPS

export const getRoadmaps = () =>
  request("GET", "/roadmaps");

export const getRoadmap = (id) =>
  request("GET", `/roadmaps/${id}`);

export const createRoadmap = (payload) =>
  request("POST", "/roadmaps", payload);

export const updateRoadmap = (id, payload) =>
  request("PATCH", `/roadmaps/${id}`, payload);

export const deleteRoadmap = (id) =>
  request("DELETE", `/roadmaps/${id}`);

// ROADMAP STEPS

export const getRoadmapSteps = (roadmapId) =>
  request("GET", `/roadmaps/${roadmapId}/steps`);

export const createRoadmapStep = (roadmapId, payload) =>
  request(
    "POST",
    `/roadmaps/${roadmapId}/steps`,
    payload
  );

export const updateRoadmapStep = (
  roadmapId,
  stepId,
  payload
) =>
  request(
    "PATCH",
    `/roadmaps/${roadmapId}/steps/${stepId}`,
    payload
  );

export const deleteRoadmapStep = (roadmapId, stepId) =>
  request(
    "DELETE",
    `/roadmaps/${roadmapId}/steps/${stepId}`
  );

// LEARNING RESOURCES

export const getResources = () =>
  request("GET", "/resources");

export const createResource = (payload) =>
  request("POST", "/resources", payload);

export const updateResource = (id, payload) =>
  request("PATCH", `/resources/${id}`, payload);

export const deleteResource = (id) =>
  request("DELETE", `/resources/${id}`);

// CAREER ANALYTICS

export const getCareerDashboard = (upcomingDays = 30) =>
  request("GET", "/career/dashboard", undefined, {
    upcoming_days: upcomingDays,
  });

export const getSkillGap = () =>
  request("GET", "/career/skill-gap");

export const getCareerReadiness = () =>
  request("GET", "/career/readiness");

export const getCareerDeadlines = () =>
  request("GET", "/career/deadlines");

export const getCareerAnalytics = async () => {
  const [goals, skills, roadmaps, projects, resources] =
    await Promise.all([
      request("GET", "/career/analytics/goals"),
      request("GET", "/career/analytics/skills"),
      request("GET", "/career/analytics/roadmaps"),
      request("GET", "/career/analytics/projects"),
      request("GET", "/career/analytics/resources"),
    ]);

  return {
    goals,
    skills,
    roadmaps,
    projects,
    resources,
  };
};
export const updateStudentSkillProgress = (
  id,
  payload
) =>
  request(
    "PATCH",
    `/student-skills/${id}/progress`,
    payload
  );

export const updateStudentSkillStatus = (
  id,
  payload
) =>
  request(
    "PATCH",
    `/student-skills/${id}/status`,
    payload
  );

export const updateProjectProgress = (
  id,
  payload
) =>
  request(
    "PATCH",
    `/projects/${id}/progress`,
    payload
  );

export const updateProjectStatus = (
  id,
  payload
) =>
  request(
    "PATCH",
    `/projects/${id}/status`,
    payload
  );
  export const updateRoadmapStatus = (id, status) =>
  request("PATCH", `/roadmaps/${id}/status`, {
    status,
  });

export const updateRoadmapStepStatus = (
  roadmapId,
  stepId,
  status
) =>
  request(
    "PATCH",
    `/roadmaps/${roadmapId}/steps/${stepId}/status`,
    { status }
  );

export const getRoadmapProgress = (id) =>
  request("GET", `/roadmaps/${id}/progress`);

export const updateCareerGoalStatus = (id, status) =>
  request("PATCH", `/career-goals/${id}/status`, {
    status,
  });