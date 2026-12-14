
import {
  careerRoles,
} from "../constants/roadmapOptions";

import {
  roadmapTemplates,
} from "../data/mock/roadmapTemplates";

import {
  getLocalDate,
} from "./attendanceUtils";

export function getCareerRoleLabel(role) {
  return careerRoles.find(
    (item) => item.value === role
  )?.label || role;
}

export function addRoadmapDays(date, days) {
  const result = new Date(`${date}T00:00:00`);

  result.setDate(result.getDate() + days);

  return getLocalDate(result);
}

export function getRoadmapMilestones(roadmap) {
  return (roadmap?.phases || []).flatMap(
    (phase) => phase.milestones || []
  );
}

export function getRoadmapProgress(roadmap) {
  const milestones = getRoadmapMilestones(roadmap);

  const completed = milestones.filter(
    (item) => item.status === "completed"
  ).length;

  return milestones.length
    ? Math.round(completed / milestones.length * 100)
    : 0;
}

export function getPhaseProgress(phase) {
  const milestones = phase.milestones || [];

  const completed = milestones.filter(
    (item) => item.status === "completed"
  ).length;

  return milestones.length
    ? Math.round(completed / milestones.length * 100)
    : 0;
}

export function getRoadmapStatus(roadmap) {
  if (getRoadmapProgress(roadmap) === 100) {
    return "completed";
  }

  return roadmap.status === "paused"
    ? "paused"
    : "active";
}

export function getRoadmapDaysRemaining(roadmap) {
  if (!roadmap?.targetDate) return null;

  const today = getLocalDate();

  const toUTC = (date) =>
    Date.parse(`${date}T00:00:00Z`);

  return Math.round(
    (toUTC(roadmap.targetDate) - toUTC(today))
      / 86400000
  );
}

export function getRoadmapSkillGaps(
  role,
  skills = []
) {
  const requiredSkills =
    roadmapTemplates[role]?.skills || [];

  return requiredSkills.map((required) => {
    const existing = skills.find(
      (skill) =>
        skill.name.trim().toLowerCase() ===
        required.name.trim().toLowerCase()
    );

    const current = existing
      ? Number(existing.proficiency) || 0
      : 0;

    return {
      name: required.name,
      current,
      target: required.target,
      gap: Math.max(0, required.target - current),
      tracked: Boolean(existing),
    };
  }).sort((a, b) => b.gap - a.gap);
}

export function generateRoadmapPhases(payload) {
  const template = roadmapTemplates[payload.role];

  if (!template) {
    throw new Error("Career roadmap template not found");
  }

  const totalDays = Number(payload.durationWeeks) * 7;

  const totalMilestones = template.phases.reduce(
    (sum, phase) => sum + phase.milestones.length,
    0
  );

  let position = 0;

  return template.phases.map((phase, phaseIndex) => ({
    id: phaseIndex + 1,
    title: phase.title,

    milestones: phase.milestones.map((milestone) => {
      position += 1;

      const dueOffset = Math.max(
        0,
        Math.ceil(position / totalMilestones * totalDays) - 1
      );

      return {
        id: position,
        ...milestone,
        status: "not_started",
        notes: "",
        dueDate: addRoadmapDays(
          payload.startDate,
          dueOffset
        ),
        completedAt: null,
      };
    }),
  }));
}

export function getRoadmapStatistics(roadmaps = []) {
  const milestones = roadmaps.flatMap(
    getRoadmapMilestones
  );

  return {
    total: roadmaps.length,

    active: roadmaps.filter(
      (item) => getRoadmapStatus(item) === "active"
    ).length,

    completed: roadmaps.filter(
      (item) => getRoadmapStatus(item) === "completed"
    ).length,

    totalMilestones: milestones.length,

    completedMilestones: milestones.filter(
      (item) => item.status === "completed"
    ).length,
  };
}

export function generateRoadmapInsights(
  roadmap,
  skills = []
) {
  if (!roadmap) return [];

  const milestones = getRoadmapMilestones(roadmap);

  const gaps = getRoadmapSkillGaps(
    roadmap.role,
    skills
  );

  const today = getLocalDate();

  const insights = [];

  const overdue = milestones.filter(
    (item) =>
      item.status !== "completed" &&
      item.dueDate < today
  );

  if (overdue.length) {
    insights.push({
      id: "overdue",
      type: "warning",
      title: "Overdue milestones",
      description:
        `${overdue.length} milestones need your attention.`,
    });
  }

  const next = milestones.find(
    (item) => item.status !== "completed"
  );

  if (next) {
    insights.push({
      id: "next",
      type: "primary",
      title: "Recommended next milestone",
      description: next.title,
    });
  }

  const largestGap = gaps.find(
    (item) => item.gap > 0
  );

  if (largestGap) {
    insights.push({
      id: "skill-gap",
      type: "warning",
      title: `Focus on ${largestGap.name}`,
      description: largestGap.tracked
        ? `Your current proficiency is ${largestGap.current}% against a target of ${largestGap.target}%.`
        : "Add this skill to Skill Management and assess your proficiency.",
    });
  }

  if (getRoadmapProgress(roadmap) === 100) {
    insights.push({
      id: "completed",
      type: "success",
      title: "Roadmap completed",
      description:
        "Review your skills and continue interview preparation.",
    });
  }

  return insights;
}
