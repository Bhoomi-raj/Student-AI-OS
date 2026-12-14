import * as api from "./careerApiService";

import {
  generateRoadmapPhases,
  addRoadmapDays,
} from "../utils/roadmapUtils";

function mapRoadmap(roadmap, steps = []) {
  const durationDays =
    roadmap.start_date && roadmap.target_date
      ? Math.round(
          (new Date(roadmap.target_date) -
            new Date(roadmap.start_date)) /
            86400000
        ) + 1
      : 0;

  return {
    id: roadmap.roadmap_id,
    title: roadmap.title,
    description: roadmap.description ?? "",
    role: "other",

    startDate: roadmap.start_date,
    targetDate: roadmap.target_date,

    durationWeeks: Math.ceil(durationDays / 7),
    dailyHours: null,

    status:
      roadmap.status === "in_progress"
        ? "active"
        : roadmap.status === "pending"
        ? "active"
        : roadmap.status === "cancelled"
        ? "paused"
        : roadmap.status,

    phases: [
      {
        id: roadmap.roadmap_id,
        title: "Learning Milestones",
        milestones: steps.map((step) => ({
          id: step.step_id,
          title: step.title,
          description: step.description ?? "",
          status: step.status,
          notes: step.description ?? "",
          estimatedHours: step.estimated_hours,
          completedAt: step.completed_at,
        })),
      },
    ],

    createdAt: roadmap.created_at,
    updatedAt: roadmap.updated_at,
    completedAt: roadmap.completed_at,
  };
}

export async function getCareerRoadmaps() {
  const roadmaps = await api.getRoadmaps();

  return Promise.all(
    roadmaps.map(async (roadmap) => {
      const steps =
        roadmap.steps ??
        (await api.getRoadmapSteps(
          roadmap.roadmap_id
        ));

      return mapRoadmap(roadmap, steps);
    })
  );
}

async function getMappedRoadmap(id) {
  const roadmap = await api.getRoadmap(id);

  const steps =
    roadmap.steps ??
    (await api.getRoadmapSteps(id));

  return mapRoadmap(roadmap, steps);
}

export async function createCareerRoadmap(payload) {
  const phases = generateRoadmapPhases(payload);

  const milestones = phases.flatMap(
    (phase) => phase.milestones ?? []
  );

  if (!milestones.length) {
    throw new Error("Roadmap must contain milestones");
  }

  const roadmap = await api.createRoadmap({
    title: payload.title.trim(),
    description: `Career preparation for ${payload.role}`,
    difficulty_level: "beginner",
    start_date: payload.startDate,

    target_date: addRoadmapDays(
      payload.startDate,
      Number(payload.durationWeeks) * 7 - 1
    ),

    generated_by: "manual",
  });

  const id = roadmap.roadmap_id;

  try {
    for (const [index, milestone] of milestones.entries()) {
      await api.createRoadmapStep(id, {
        title: milestone.title,
        description: milestone.description || null,
        step_number: index + 1,
        priority: "medium",
      });
    }
  } catch (error) {
    try {
      await api.deleteRoadmap(id);
    } catch {
      throw new Error(
        "Roadmap creation failed and cleanup failed. Check saved roadmaps."
      );
    }

    throw error;
  }

  return getMappedRoadmap(id);
}

export async function updateCareerRoadmapStatus(
  id,
  status
) {
  const backendStatus = {
    active: "in_progress",
    paused: "cancelled",
    completed: "completed",
  }[status];

  if (!backendStatus) {
    throw new Error("Unsupported roadmap status");
  }

  await api.updateRoadmapStatus(id, backendStatus);

  return getMappedRoadmap(id);
}

export async function updateRoadmapMilestone(
  roadmapId,
  milestoneId,
  payload
) {
  if ("notes" in payload) {
    await api.updateRoadmapStep(
      roadmapId,
      milestoneId,
      {
        description: payload.notes,
      }
    );
  }

  if ("status" in payload) {
    await api.updateRoadmapStepStatus(
      roadmapId,
      milestoneId,
      payload.status
    );
  }

  return getMappedRoadmap(roadmapId);
}

export async function deleteCareerRoadmap(id) {
  await api.deleteRoadmap(id);

  return { success: true };
}