
import { getLocalDate } from "./attendanceUtils";

import {
  productivityWeights,
  analyticsCategoryColors,
} from "../constants/productivityAnalyticsOptions";

function clamp(value) {
  return Math.max(0, Math.min(100, value));
}

function percentage(value, total) {
  return total > 0
    ? Math.round(clamp(value / total * 100))
    : null;
}

function sumMinutes(sessions) {
  return sessions.reduce(
    (sum, session) =>
      sum + Math.max(
        0,
        Number(session.durationMinutes) || 0
      ),
    0
  );
}

function dateOffset(days, now = new Date()) {
  const date = new Date(now);
  date.setDate(date.getDate() + days);

  return getLocalDate(date);
}

export function getAnalyticsRange(
  days = 7,
  now = new Date()
) {
  return {
    start: dateOffset(-(days - 1), now),
    end: getLocalDate(now),
  };
}

function isInRange(date, range) {
  return (
    typeof date === "string" &&
    date >= range.start &&
    date <= range.end
  );
}

function timestampDate(value) {
  if (!value) return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? null
    : getLocalDate(date);
}

export function getStudyActivity(
  sessions = [],
  days = 7,
  now = new Date()
) {
  return Array.from({ length: days }, (_, index) => {
    const date = dateOffset(
      index - days + 1,
      now
    );

    const dailySessions = sessions.filter(
      (session) => session.date === date
    );

    const minutes = sumMinutes(dailySessions);

    return {
      date,
      day: new Date(
        `${date}T00:00:00`
      ).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
      }),
      minutes,
      hours: Number((minutes / 60).toFixed(2)),
      sessions: dailySessions.length,
    };
  });
}

export function getStudyHeatmap(
  sessions = [],
  days = 91,
  dailyTarget = 360,
  now = new Date()
) {
  return getStudyActivity(
    sessions,
    days,
    now
  ).map((day) => {
    const ratio =
      day.minutes / Math.max(1, dailyTarget);

    let level = 0;

    if (day.minutes > 0) {
      level = Math.min(
        5,
        Math.max(1, Math.ceil(ratio * 5))
      );
    }

    return {
      ...day,
      level,
    };
  });
}

export function getAnalyticsDistribution(
  sessions = []
) {
  const distribution = {};

  sessions.forEach((session) => {
    const category = session.category || "other";

    distribution[category] =
      (distribution[category] || 0) +
      Math.max(
        0,
        Number(session.durationMinutes) || 0
      );
  });

  const total = sumMinutes(sessions);

  return Object.entries(distribution)
    .filter(([, minutes]) => minutes > 0)
    .map(([category, minutes]) => ({
      category,

      name:
        category === "dsa"
          ? "DSA"
          : category.charAt(0).toUpperCase() +
            category.slice(1),

      minutes,
      percentage: percentage(minutes, total),

      color:
        analyticsCategoryColors[category] ||
        analyticsCategoryColors.other,
    }))
    .sort((a, b) => b.minutes - a.minutes);
}

export function calculateProductivityScore(
  metrics
) {
  let weightedScore = 0;
  let totalWeight = 0;

  Object.entries(productivityWeights)
    .forEach(([key, weight]) => {
      const value = metrics[key];

      if (
        value == null ||
        !Number.isFinite(value)
      ) {
        return;
      }

      weightedScore += clamp(value) * weight;
      totalWeight += weight;
    });

  return totalWeight
    ? Math.round(weightedScore / totalWeight)
    : null;
}

export function getProductivityRating(score) {
  if (score == null) return "No data";
  if (score >= 85) return "Excellent";
  if (score >= 70) return "Good";
  if (score >= 50) return "Average";

  return "Needs Improvement";
}

export function getCurrentStudyStreak(
  sessions = [],
  now = new Date()
) {
  const dates = new Set(
    sessions
      .filter(
        (session) => session.durationMinutes > 0
      )
      .map((session) => session.date)
  );

  let offset = dates.has(getLocalDate(now))
    ? 0
    : -1;

  let streak = 0;

  while (dates.has(dateOffset(offset, now))) {
    streak++;
    offset--;
  }

  return streak;
}

export function getProductivityAnalytics(
  data,
  days = 7,
  now = new Date()
) {
  const range = getAnalyticsRange(days, now);

  const allSessions = data.studySessions || [];
  const allTasks = data.tasks || [];
  const allGoals = data.goals || [];
  const allPlans = data.studyPlans || [];
  const allReminders = data.reminders || [];

  const sessions = allSessions.filter(
    (session) => isInRange(session.date, range)
  );

  const activity = getStudyActivity(
    sessions,
    days,
    now
  );

  const totalMinutes = sumMinutes(sessions);

  const activeDays = activity.filter(
    (day) => day.minutes > 0
  ).length;

  const dailyTarget = Math.max(
    1,
    Number(data.settings?.dailyStudyGoal) || 360
  );

  const targetMinutes = dailyTarget * days;

  // Study performance

  const studyAchievement = percentage(
    totalMinutes,
    targetMinutes
  );

  const consistency = percentage(
    activeDays,
    days
  );

  // Tasks created within the selected period

  const tasks = allTasks.filter((task) =>
    isInRange(
      timestampDate(task.createdAt),
      range
    )
  );

  const completedTasks = tasks.filter(
    (task) =>
      task.status === "completed" &&
      isInRange(
        timestampDate(task.completedAt),
        range
      )
  ).length;

  const overdueTasks = allTasks.filter(
    (task) =>
      task.status !== "completed" &&
      task.dueDate &&
      task.dueDate < range.end
  ).length;

  const taskCompletion = percentage(
    completedTasks,
    tasks.length
  );

  // Goals overlapping the selected period

  const goals = allGoals.filter(
    (goal) =>
      (!goal.startDate ||
        goal.startDate <= range.end) &&
      (!goal.deadline ||
        goal.deadline >= range.start)
  );

  const validGoals = goals.filter(
    (goal) =>
      Number(goal.targetValue ?? goal.target) > 0
  );

  const goalProgress = validGoals.length
    ? Math.round(
        validGoals.reduce((sum, goal) => {
          const target = Number(
            goal.targetValue ?? goal.target
          );

          const current = Number(
            goal.currentValue ?? goal.current ?? 0
          );

          return sum + clamp(
            current / target * 100
          );
        }, 0) / validGoals.length
      )
    : null;

  const completedGoals = validGoals.filter(
    (goal) =>
      Number(goal.currentValue ?? goal.current) >=
      Number(goal.targetValue ?? goal.target)
  ).length;

  // Pomodoro analytics

  const pomodoroSessions = sessions.filter(
    (session) => session.source === "pomodoro"
  );

  const pomodoroMinutes = sumMinutes(
    pomodoroSessions
  );

  // Study planner analytics

  const plans = allPlans.filter(
    (plan) => isInRange(plan.date, range)
  );

  const studyBlocks = plans.flatMap(
    (plan) =>
      (plan.blocks || []).filter(
        (block) => block.type === "study"
      )
  );

  const plannedMinutes = studyBlocks.reduce(
    (sum, block) =>
      sum + (Number(block.durationMinutes) || 0),
    0
  );

  const completedPlanMinutes = studyBlocks
    .filter((block) => block.completed)
    .reduce(
      (sum, block) =>
        sum + (Number(block.durationMinutes) || 0),
      0
    );

  const plannerCompletion = percentage(
    completedPlanMinutes,
    plannedMinutes
  );

  // Reminder analytics

  const reminders = allReminders.filter(
    (reminder) => isInRange(reminder.date, range)
  );

  const completedReminders = reminders.filter(
    (reminder) => reminder.status === "completed"
  ).length;

  // Final productivity score

  const metrics = {
    study: studyAchievement,
    tasks: taskCompletion,
    consistency,
    goals: goalProgress,
    planner: plannerCompletion,
  };

  const score = calculateProductivityScore(
    metrics
  );

  return {
    range,
    days,
    score,
    rating: getProductivityRating(score),
    metrics,

    totalMinutes,
    dailyTarget,
    targetMinutes,
    activeDays,
    totalSessions: sessions.length,

    averageDailyMinutes: Math.round(
      totalMinutes / days
    ),

    streak: getCurrentStudyStreak(
      allSessions,
      now
    ),

    totalTasks: tasks.length,
    completedTasks,
    overdueTasks,
    totalGoals: goals.length,
    completedGoals,

    pomodoroSessions: pomodoroSessions.length,
    pomodoroMinutes,

    totalPlans: plans.length,

    completedPlans: plans.filter(
      (plan) => plan.status === "completed"
    ).length,

    plannedMinutes,
    completedPlanMinutes,

    totalReminders: reminders.length,
    completedReminders,

    activity,

    distribution:
      getAnalyticsDistribution(sessions),

    heatmap: getStudyHeatmap(
      allSessions,
      91,
      dailyTarget,
      now
    ),
  };
}

export function generateProductivityInsights(
  analytics
) {
  const insights = [];

  if (analytics.metrics.study < 70) {
    insights.push({
      id: "study",
      type: "warning",
      title: "Improve your study time",
      description:
        "Your study time is below 70% of your target. Allocate dedicated study blocks.",
    });
  }

  if (analytics.overdueTasks > 0) {
    insights.push({
      id: "tasks",
      type: "danger",
      title: "Complete overdue tasks",
      description:
        `You have ${analytics.overdueTasks} overdue tasks. Prioritize them in your next study plan.`,
    });
  }

  if (analytics.metrics.consistency < 60) {
    insights.push({
      id: "consistency",
      type: "warning",
      title: "Build a consistent study habit",
      description:
        "Try studying every day, even if you can only manage a short session.",
    });
  }

  if (analytics.streak >= 7) {
    insights.push({
      id: "streak",
      type: "success",
      title: "Excellent study streak",
      description:
        `You have maintained a ${analytics.streak}-day study streak. Keep it going.`,
    });
  }

  if (
    analytics.metrics.planner !== null &&
    analytics.metrics.planner < 60
  ) {
    insights.push({
      id: "planner",
      type: "warning",
      title: "Create more realistic study plans",
      description:
        "Reduce your planned workload or use shorter study blocks to improve completion.",
    });
  }

  if (
    analytics.metrics.goals !== null &&
    analytics.metrics.goals < 50
  ) {
    insights.push({
      id: "goals",
      type: "warning",
      title: "Review your goals",
      description:
        "Break larger goals into smaller and measurable milestones.",
    });
  }

  if (
    analytics.pomodoroSessions === 0 &&
    analytics.totalSessions > 0
  ) {
    insights.push({
      id: "pomodoro",
      type: "info",
      title: "Try focused study sessions",
      description:
        "Use the Pomodoro timer to structure your study time and breaks.",
    });
  }

  if (!insights.length) {
    insights.push({
      id: "general",
      type: "info",
      title: "Keep tracking your progress",
      description:
        "Log study sessions and update your tasks regularly for more useful insights.",
    });
  }

  return insights;
}
