
import { isValidDate } from "./attendanceUtils";

import {
  plannerPriorities,
  plannerModes,
  studyBlockOptions,
  breakOptions,
} from "../constants/plannerOptions";

export function timeToMinutes(time) {
  const [hours, minutes] = time.split(":").map(Number);

  return hours * 60 + minutes;
}

export function minutesToTime(minutes) {
  if (minutes === 1440) return "24:00";

  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;

  return `${String(hours).padStart(2, "0")}:${String(
    remaining
  ).padStart(2, "0")}`;
}

export function getDaysUntil(deadline, date) {
  if (!isValidDate(deadline) || !isValidDate(date)) {
    return null;
  }

  return Math.round(
    (Date.parse(deadline) - Date.parse(date)) /
      86400000
  );
}

export function getUrgencyScore(deadline, date) {
  const days = getDaysUntil(deadline, date);

  if (days === null) return 0;
  if (days <= 0) return 40;
  if (days <= 1) return 35;
  if (days <= 3) return 30;
  if (days <= 7) return 20;

  return 10;
}

export function calculatePriorityScore(
  activity,
  settings
) {
  let score =
    (plannerPriorities[activity.priority] || 10) +
    getUrgencyScore(
      activity.deadline,
      settings.date
    ) +
    (activity.importance || 0);

  score += activity.attendanceBonus || 0;
  score += activity.performanceBonus || 0;
  score += activity.preparationBonus || 0;

  if (
    settings.mode === "exam" &&
    activity.source === "exam"
  ) {
    score += 25;
  }

  if (
    settings.mode === "task" &&
    activity.source === "task"
  ) {
    score += 25;
  }

  if (
    settings.mode === "career" &&
    ["career", "skills", "dsa"].includes(
      activity.category
    )
  ) {
    score += 25;
  }

  return score;
}

export function validatePlannerSettings(settings) {
  if (!isValidDate(settings.date)) {
    throw new Error("Choose a valid plan date");
  }

  if (
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(
      settings.startTime
    )
  ) {
    throw new Error("Invalid start time");
  }

  const hours = Number(settings.availableHours);

  if (
    !Number.isFinite(hours) ||
    hours < 0.5 ||
    hours > 16
  ) {
    throw new Error(
      "Available hours must be between 0.5 and 16"
    );
  }

  if (
    !studyBlockOptions.some(
      (option) =>
        option.value === Number(settings.blockMinutes)
    )
  ) {
    throw new Error("Invalid study block duration");
  }

  if (
    !breakOptions.some(
      (option) =>
        option.value === Number(settings.breakMinutes)
    )
  ) {
    throw new Error("Invalid break duration");
  }

  if (
    !plannerModes.some(
      (option) => option.value === settings.mode
    )
  ) {
    throw new Error("Invalid planning mode");
  }

  const totalMinutes = Math.round(hours * 60);

  if (
    timeToMinutes(settings.startTime) +
      totalMinutes >
    1440
  ) {
    throw new Error(
      "Study plan cannot extend beyond midnight"
    );
  }
}

export function getPlanStatistics(plan) {
  const blocks = plan?.blocks || [];

  const studyBlocks = blocks.filter(
    (block) => block.type === "study"
  );

  const breakBlocks = blocks.filter(
    (block) => block.type === "break"
  );

  const completed = studyBlocks.filter(
    (block) => block.completed
  );

  const studyMinutes = studyBlocks.reduce(
    (sum, block) => sum + block.durationMinutes,
    0
  );

  const breakMinutes = breakBlocks.reduce(
    (sum, block) => sum + block.durationMinutes,
    0
  );

  const completedMinutes = completed.reduce(
    (sum, block) => sum + block.durationMinutes,
    0
  );

  return {
    totalBlocks: studyBlocks.length,
    completedBlocks: completed.length,
    studyMinutes,
    breakMinutes,
    completedMinutes,
    totalMinutes: studyMinutes + breakMinutes,

    completionRate: studyMinutes
      ? Math.round(
          (completedMinutes / studyMinutes) * 100
        )
      : 0,

    unscheduledMinutes: (plan?.unscheduled || [])
      .reduce(
        (sum, item) => sum + item.remainingMinutes,
        0
      ),
  };
}
