
import { getLocalDate } from "./attendanceUtils";

export function formatStudyDuration(minutes = 0) {
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;

  if (hours === 0) return `${remaining}m`;
  if (remaining === 0) return `${hours}h`;

  return `${hours}h ${remaining}m`;
}

export function getTodayTasks(tasks = []) {
  const today = getLocalDate();

  return tasks.filter(
    (task) =>
      task.dueDate === today &&
      task.status !== "completed"
  );
}

export function getStudyStreak(sessions = []) {
  const studyDates = new Set(
    sessions
      .filter((session) => session.durationMinutes > 0)
      .map((session) => session.date)
  );

  const date = new Date();

  if (!studyDates.has(getLocalDate(date))) {
    date.setDate(date.getDate() - 1);
  }

  let streak = 0;

  while (studyDates.has(getLocalDate(date))) {
    streak++;
    date.setDate(date.getDate() - 1);
  }

  return streak;
}

export function getWeeklyActivity(sessions = []) {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date();

    date.setDate(date.getDate() - (6 - index));

    const dateString = getLocalDate(date);

    const minutes = sessions
      .filter((item) => item.date === dateString)
      .reduce(
        (sum, item) => sum + item.durationMinutes,
        0
      );

    return {
      date: dateString,
      day: date.toLocaleDateString("en-IN", {
        weekday: "short",
      }),
      minutes,
      hours: Number((minutes / 60).toFixed(2)),
    };
  });
}

export function getGoalProgress(goal) {
  const target = Number(
    goal.targetValue ?? goal.target ?? 0
  );

  const current = Number(
    goal.currentValue ?? goal.current ?? 0
  );

  if (target <= 0) return 0;

  return Math.max(
    0,
    Math.min(100, (current / target) * 100)
  );
}

export function getProductivityStatistics(data) {
  const tasks = data.tasks ?? [];
  const sessions = data.studySessions ?? [];
  const goals = data.goals ?? [];

  const today = getLocalDate();

  const todayMinutes = sessions
    .filter((session) => session.date === today)
    .reduce(
      (sum, session) => sum + session.durationMinutes,
      0
    );

  const completedTasks = tasks.filter(
    (task) => task.status === "completed"
  ).length;

  const weeklyActivity = getWeeklyActivity(sessions);

  const weeklyMinutes = weeklyActivity.reduce(
    (sum, item) => sum + item.minutes,
    0
  );

  return {
    totalTasks: tasks.length,

    pendingTasks: tasks.length - completedTasks,

    completedTasks,

    completionRate: tasks.length
      ? Math.round(completedTasks / tasks.length * 100)
      : null,

    todayMinutes,

    weeklyMinutes,

    streak: getStudyStreak(sessions),

    activeGoals: goals.filter(
      (goal) => goal.status === "active"
    ).length,

    weeklyActivity,
  };
}
