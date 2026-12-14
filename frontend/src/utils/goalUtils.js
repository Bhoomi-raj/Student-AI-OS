
import { getLocalDate } from "./attendanceUtils";

export function getGoalProgress(goal) {
  if (goal.targetValue <= 0) return 0;

  return Math.max(
    0,
    Math.min(
      100,
      (goal.currentValue / goal.targetValue) * 100
    )
  );
}

export function getGoalStatus(
  goal,
  today = getLocalDate()
) {
  if (
    goal.targetValue > 0 &&
    goal.currentValue >= goal.targetValue
  ) {
    return "completed";
  }

  if (goal.deadline && goal.deadline < today) {
    return "overdue";
  }

  return "active";
}

export function getGoalDaysRemaining(
  deadline,
  today = getLocalDate()
) {
  if (!deadline) return null;

  return Math.round(
    (Date.parse(deadline) - Date.parse(today)) /
      86400000
  );
}

export function getGoalDeadlineLabel(goal) {
  const days = getGoalDaysRemaining(goal.deadline);

  if (days === null) return "No deadline";

  if (getGoalStatus(goal) === "completed") {
    return "Goal achieved";
  }

  if (days === 0) return "Due today";

  if (days < 0) {
    return `${Math.abs(days)} days overdue`;
  }

  if (days === 1) return "Due tomorrow";

  return `${days} days remaining`;
}

export function getGoalStatistics(goals = []) {
  const completed = goals.filter(
    (goal) => getGoalStatus(goal) === "completed"
  ).length;

  const active = goals.filter(
    (goal) => getGoalStatus(goal) === "active"
  ).length;

  const overdue = goals.filter(
    (goal) => getGoalStatus(goal) === "overdue"
  ).length;

  const averageProgress = goals.length
    ? goals.reduce(
        (sum, goal) => sum + getGoalProgress(goal),
        0
      ) / goals.length
    : 0;

  return {
    total: goals.length,
    active,
    completed,
    overdue,

    completionRate: goals.length
      ? (completed / goals.length) * 100
      : 0,

    averageProgress,
  };
}

export function filterGoals(goals = [], filters) {
  const query = filters.search.trim().toLowerCase();

  return goals.filter((goal) => {
    const matchesSearch =
      goal.title.toLowerCase().includes(query) ||
      (goal.description || "")
        .toLowerCase()
        .includes(query);

    const matchesCategory =
      filters.category === "all" ||
      goal.category === filters.category;

    const matchesPeriod =
      filters.period === "all" ||
      goal.period === filters.period;

    const matchesStatus =
      filters.status === "all" ||
      getGoalStatus(goal) === filters.status;

    return (
      matchesSearch &&
      matchesCategory &&
      matchesPeriod &&
      matchesStatus
    );
  });
}

export function sortGoals(goals = []) {
  const priority = {
    overdue: 0,
    active: 1,
    completed: 2,
  };

  return [...goals].sort(
    (a, b) =>
      priority[getGoalStatus(a)] -
        priority[getGoalStatus(b)] ||
      (a.deadline || "9999-12-31").localeCompare(
        b.deadline || "9999-12-31"
      ) ||
      b.id - a.id
  );
}
