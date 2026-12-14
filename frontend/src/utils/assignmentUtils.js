import { getLocalDate } from "./attendanceUtils";

export function isAssignmentCompleted(assignment) {
  return [
    "completed",
    "submitted",
    "graded",
  ].includes(assignment.status);
}

export function getAssignmentDaysRemaining(
  dueDate,
  today = getLocalDate()
) {
  if (!dueDate) return null;

  return Math.round(
    (Date.parse(dueDate) - Date.parse(today)) /
      86400000
  );
}

export function isAssignmentOverdue(assignment) {
  const days = getAssignmentDaysRemaining(
    assignment.dueDate
  );

  return (
    !isAssignmentCompleted(assignment) &&
    days !== null &&
    days < 0
  );
}

export function getAssignmentDeadlineLabel(assignment) {
  if (isAssignmentCompleted(assignment)) {
    return assignment.status === "graded"
      ? "Graded"
      : "Submitted";
  }

  const days = getAssignmentDaysRemaining(
    assignment.dueDate
  );

  if (days === null) return "No deadline";

  if (days < 0) {
    return `${Math.abs(days)} day(s) overdue`;
  }

  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";

  return `Due in ${days} days`;
}

export function getAssignmentStatistics(
  assignments = []
) {
  const completed = assignments.filter(
    isAssignmentCompleted
  ).length;

  const pending = assignments.filter(
    (item) => item.status === "pending"
  ).length;

  const inProgress = assignments.filter(
    (item) => item.status === "in_progress"
  ).length;

  const overdue = assignments.filter(
    isAssignmentOverdue
  ).length;

  const remainingHours = assignments
    .filter((item) => !isAssignmentCompleted(item))
    .reduce(
      (sum, item) => sum + item.estimatedHours,
      0
    );

  return {
    total: assignments.length,
    completed,
    pending,
    inProgress,
    overdue,
    remainingHours,

    completionRate:
      assignments.length > 0
        ? Math.round(
            completed / assignments.length * 100
          )
        : 0,
  };
}

export function sortAssignments(assignments = []) {
  const priorityOrder = {
    high: 0,
    medium: 1,
    low: 2,
  };

  return [...assignments].sort((a, b) => {
    const completedDifference =
      Number(isAssignmentCompleted(a)) -
      Number(isAssignmentCompleted(b));

    if (completedDifference !== 0) {
      return completedDifference;
    }

    return (
      (a.dueDate || "9999-12-31").localeCompare(
        b.dueDate || "9999-12-31"
      ) ||
      priorityOrder[a.priority] -
        priorityOrder[b.priority]
    );
  });
}