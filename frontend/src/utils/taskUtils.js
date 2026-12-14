
import { getLocalDate } from "./attendanceUtils";
import { priorityOrder } from "../constants/taskOptions";

export function isTaskCompleted(task) {
  return task.status === "completed";
}

export function isTaskOverdue(task) {
  return (
    !isTaskCompleted(task) &&
    Boolean(task.dueDate) &&
    task.dueDate < getLocalDate()
  );
}

export function getTaskDaysRemaining(task) {
  if (!task.dueDate) return null;

  return Math.round(
    (
      Date.parse(task.dueDate) -
      Date.parse(getLocalDate())
    ) / 86400000
  );
}

export function getTaskDeadlineLabel(task) {
  if (isTaskCompleted(task)) {
    return "Completed";
  }

  const days = getTaskDaysRemaining(task);

  if (days === null) return "No deadline";

  if (days < 0) {
    return `Overdue by ${Math.abs(days)} day(s)`;
  }

  if (days === 0) return "Due today";

  if (days === 1) return "Due tomorrow";

  return `Due in ${days} days`;
}

export function getTaskStatistics(tasks = []) {
  const completed = tasks.filter(
    isTaskCompleted
  ).length;

  const pending = tasks.filter(
    (task) => task.status === "pending"
  ).length;

  const inProgress = tasks.filter(
    (task) => task.status === "in_progress"
  ).length;

  const overdue = tasks.filter(
    isTaskOverdue
  ).length;

  const remainingMinutes = tasks
    .filter((task) => !isTaskCompleted(task))
    .reduce(
      (sum, task) =>
        sum + task.estimatedMinutes,
      0
    );

  return {
    total: tasks.length,
    completed,
    pending,
    inProgress,
    overdue,
    remainingMinutes,

    completionRate: tasks.length
      ? Math.round(
          completed / tasks.length * 100
        )
      : 0,
  };
}

export function filterTasks(tasks, filters) {
  const query = filters.search
    .trim()
    .toLowerCase();

  return tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(query) ||
      (task.description ?? "")
        .toLowerCase()
        .includes(query);

    const matchesCategory =
      filters.category === "all" ||
      task.category === filters.category;

    const matchesPriority =
      filters.priority === "all" ||
      task.priority === filters.priority;

    const matchesStatus =
      filters.status === "all" ||
      (
        filters.status === "overdue"
          ? isTaskOverdue(task)
          : task.status === filters.status
      );

    return (
      matchesSearch &&
      matchesCategory &&
      matchesPriority &&
      matchesStatus
    );
  });
}

export function sortTasks(tasks, sortBy = "deadline") {
  return [...tasks].sort((a, b) => {
    if (sortBy === "priority") {
      return (
        priorityOrder[a.priority] -
        priorityOrder[b.priority]
      );
    }

    if (sortBy === "title") {
      return a.title.localeCompare(b.title);
    }

    if (sortBy === "newest") {
      return (
        b.createdAt.localeCompare(a.createdAt) ||
        b.id - a.id
      );
    }

    return (
      (a.dueDate || "9999-12-31")
        .localeCompare(
          b.dueDate || "9999-12-31"
        ) ||
      priorityOrder[a.priority] -
      priorityOrder[b.priority]
    );
  });
}
