
import {
  calculateStudyPriority,
  validatePlannerSettings,
  timeToMinutes,
  minutesToTime,
  formatDuration,
} from "../utils/aiPlannerUtils";

import {
  analyzeSubjectPerformance,
} from "../utils/academicAIUtils";

export function collectStudyActivities(context) {
  const activities = [];

  const academic = context?.academic;
  const productivity = context?.productivity;

  // Upcoming examinations

  for (const exam of academic?.upcomingExams || []) {
    activities.push({
      title: `Prepare for ${
        exam.subject || exam.title || "exam"
      }`,
      type: "exam",
      priority: "high",
      deadline: exam.date,
      preparation: exam.preparation,
      estimatedMinutes: 120,
    });
  }

  // Weak subjects

  const subjects =
    analyzeSubjectPerformance(academic);

  for (const subject of subjects) {
    if (subject.risk !== "low") {
      activities.push({
        title: `Revise ${subject.subject}`,
        type: "revision",
        priority:
          subject.risk === "high"
            ? "high"
            : "medium",
        preparation: subject.percentage,
        estimatedMinutes: 60,
      });
    }
  }

  // Pending assignments

  for (const assignment of academic?.pendingAssignments || []) {
    activities.push({
      title: assignment.title || "Complete assignment",
      type: "assignment",
      priority: assignment.priority || "medium",
      deadline: assignment.dueDate,
      estimatedMinutes: 60,
    });
  }

  // High priority tasks

  for (const task of productivity?.highPriorityTasks || []) {
    const estimate = Number(task.estimatedMinutes);

    activities.push({
      title: task.title || "Complete pending task",
      type: "task",
      priority: "high",
      deadline: task.dueDate,
      estimatedMinutes:
        Number.isFinite(estimate) && estimate > 0
          ? Math.round(estimate)
          : 45,
    });
  }

  // Overdue tasks

  for (const task of productivity?.overdueTasks || []) {
    const exists = activities.some(
      (activity) => activity.title === task.title
    );

    if (!exists) {
      activities.push({
        title: task.title || "Complete overdue task",
        type: "task",
        priority: "high",
        deadline: task.dueDate,
        estimatedMinutes: 45,
      });
    }
  }

  return activities
    .map((activity, index) => ({
      ...activity,
      id: `activity-${index}`,
      score: calculateStudyPriority(activity),
      remainingMinutes: activity.estimatedMinutes,
    }))
    .sort((a, b) => b.score - a.score);
}

export function generateAIStudyPlan(
  context,
  settings
) {
  const error = validatePlannerSettings(settings);

  if (error) {
    throw new Error(error);
  }

  if (!context?.academic && !context?.productivity) {
    throw new Error(
      "Enable Academic or Productivity Data in Student Context."
    );
  }

  const activities = collectStudyActivities(context);

  const queue = [...activities];

  const blocks = [];

  const totalMinutes = Math.round(
    Number(settings.hours) * 60
  );

  const blockDuration = Number(
    settings.blockDuration
  );

  const breakDuration = Number(
    settings.breakDuration
  );

  let remaining = totalMinutes;

  let currentTime = timeToMinutes(
    settings.startTime
  );

  let studyMinutes = 0;
  let breakMinutes = 0;

  function addBlock(title, type, duration, score = 0) {
    blocks.push({
      id: crypto.randomUUID(),
      title,
      type,
      duration,
      score,
      startTime: minutesToTime(currentTime),
      endTime: minutesToTime(currentTime + duration),
    });

    currentTime += duration;
    remaining -= duration;
  }

  while (remaining > 0 && queue.length > 0) {
    const activity = queue.shift();

    const duration = Math.min(
      blockDuration,
      remaining,
      activity.remainingMinutes
    );

    addBlock(
      activity.title,
      activity.type,
      duration,
      activity.score
    );

    studyMinutes += duration;

    activity.remainingMinutes -= duration;

    // Round-robin scheduling after initial prioritization

    if (activity.remainingMinutes > 0) {
      queue.push(activity);
    }

    // Only add breaks between study blocks

    if (
      queue.length > 0 &&
      remaining > breakDuration
    ) {
      addBlock(
        "Short Break",
        "break",
        breakDuration
      );

      breakMinutes += breakDuration;
    }
  }

  // Use spare time for general revision

  while (remaining > 0) {
    const duration = Math.min(
      blockDuration,
      remaining
    );

    addBlock(
      "General Revision & Practice",
      "revision",
      duration
    );

    studyMinutes += duration;

    if (remaining > breakDuration) {
      addBlock(
        "Short Break",
        "break",
        breakDuration
      );

      breakMinutes += breakDuration;
    }
  }

  return {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    settings: { ...settings },
    blocks,
    studyMinutes,
    breakMinutes,
    totalMinutes,
    unscheduledActivities: queue.map(
      (activity) => ({
        title: activity.title,
        remainingMinutes: activity.remainingMinutes,
      })
    ),
  };
}

export function generateAIPlannerResponse(
  message,
  context
) {
  if (!context?.academic && !context?.productivity) {
    return "Enable Academic or Productivity Data from Student Context to generate a personalized study plan.";
  }

  const match = message.match(
    /(\d+(?:\.\d+)?)\s*(?:hours?|hrs?)\b/i
  );

  const hours = match
    ? Math.min(12, Math.max(1, Number(match[1])))
    : 4;

  const plan = generateAIStudyPlan(context, {
    hours,
    startTime: "09:00",
    blockDuration: 50,
    breakDuration: 10,
  });

  const schedule = plan.blocks
    .map(
      (block) =>
        `${block.startTime} - ${block.endTime}: ${block.title}`
    )
    .join("\n");

  const remaining = plan.unscheduledActivities
    .map(
      (activity) =>
        `• ${activity.title}: ${activity.remainingMinutes} minutes`
    )
    .join("\n");

  return `Personalized Study Plan

Total available time: ${formatDuration(plan.totalMinutes)}
Focused study: ${formatDuration(plan.studyMinutes)}
Breaks: ${formatDuration(plan.breakMinutes)}

YOUR SCHEDULE

${schedule}

${
  remaining
    ? `REMAINING ACTIVITIES\n${remaining}\n`
    : ""
}
This schedule prioritizes recorded examinations, weak subjects, assignments and important tasks.

The default starting time is 09:00 AM. Open AI Study Planner to customize your schedule.`;
}
