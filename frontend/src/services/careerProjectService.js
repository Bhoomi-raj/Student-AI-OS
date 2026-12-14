import * as api from "./careerApiService";
import { mapProject } from "../utils/careerMappers";

const PROJECT_TYPES = [
  "personal",
  "academic",
  "hackathon",
  "internship",
  "freelance",
  "open_source",
];

function mapProjectPayload(payload) {
  const body = {};

  if ("title" in payload) {
    body.title = payload.title.trim();
  }

  if ("description" in payload) {
    body.description =
      payload.description?.trim() || null;
  }

  if ("category" in payload) {
    if (!PROJECT_TYPES.includes(payload.category)) {
      throw new Error("Unsupported project category");
    }

    body.project_type = payload.category;
  }

  if ("techStack" in payload) {
    body.technology_stack = payload.techStack;
  }

  if ("githubUrl" in payload) {
    body.github_url = payload.githubUrl || null;
  }

  if ("liveUrl" in payload) {
    body.deployment_url = payload.liveUrl || null;
  }

  if ("documentationUrl" in payload) {
    body.documentation_url =
      payload.documentationUrl || null;
  }

  if ("startDate" in payload) {
    body.start_date = payload.startDate || null;
  }

  if ("endDate" in payload) {
    body.target_date = payload.endDate || null;
  }

  if ("featured" in payload) {
    body.is_portfolio_project =
      Boolean(payload.featured);
  }

  return body;
}

export async function getProjects() {
  const data = await api.getProjects();

  return data.map(mapProject);
}

async function synchronizeProgress(id, payload) {
  if ("progress" in payload) {
    const progress = Number(payload.progress);

    if (
      !Number.isFinite(progress) ||
      progress < 0 ||
      progress > 100
    ) {
      throw new Error("Invalid project progress");
    }

    await api.updateProjectProgress(id, {
      progress_percentage: progress,
    });
  }

  if (
    ["on_hold", "cancelled", "completed"].includes(
      payload.status
    )
  ) {
    await api.updateProjectStatus(id, {
      status: payload.status,
    });
  }

  const projects = await getProjects();

  return projects.find(
    (project) => String(project.id) === String(id)
  );
}

export async function createProject(payload) {
  const body = mapProjectPayload(payload);

  const project = await api.createProject(body);

  return synchronizeProgress(
    project.project_id,
    payload
  );
}

export async function updateProject(id, payload) {
  const body = mapProjectPayload(payload);

  if (Object.keys(body).length) {
    await api.updateProject(id, body);
  }

  return synchronizeProgress(id, payload);
}

export async function deleteProject(id) {
  await api.deleteProject(id);

  return { success: true };
}

export async function toggleFeaturedProject(id) {
  const projects = await getProjects();

  const project = projects.find(
    (item) => String(item.id) === String(id)
  );

  if (!project) {
    throw new Error("Project not found");
  }

  const data = await api.updateProject(id, {
    is_portfolio_project: !project.featured,
  });

  return mapProject(data);
}