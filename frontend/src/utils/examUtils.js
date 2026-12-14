import { getLocalDate } from "./attendanceUtils";

export function getDaysRemaining(
  examDate,
  today = getLocalDate()
) {
  if (!examDate) return null;

  return Math.round(
    (Date.parse(examDate) - Date.parse(today)) /
      86400000
  );
}

export function getExamStatus(exam) {
  if (exam.status === "completed") {
    return "completed";
  }

  if (exam.status === "cancelled") {
    return "cancelled";
  }

  if (getDaysRemaining(exam.date) < 0) {
    return "overdue";
  }

  return "upcoming";
}

export function getExamPriority(exam) {
  const days = getDaysRemaining(exam.date);

  if (getExamStatus(exam) !== "upcoming") {
    return "low";
  }

  if (days <= 3 && exam.preparation < 80) {
    return "high";
  }

  if (days <= 7 && exam.preparation < 60) {
    return "high";
  }

  if (days <= 7 || exam.preparation < 50) {
    return "medium";
  }

  return "low";
}

export function getExamStatistics(exams = []) {
  const upcoming = exams.filter(
    (exam) => getExamStatus(exam) === "upcoming"
  );

  const completed = exams.filter(
    (exam) => getExamStatus(exam) === "completed"
  );

  const overdue = exams.filter(
    (exam) => getExamStatus(exam) === "overdue"
  );

  const averagePreparation =
    upcoming.length > 0
      ? Math.round(
          upcoming.reduce(
            (sum, exam) => sum + exam.preparation,
            0
          ) / upcoming.length
        )
      : null;

  return {
    total: exams.length,
    upcoming: upcoming.length,
    completed: completed.length,
    overdue: overdue.length,
    averagePreparation,
  };
}

export function sortExams(exams = []) {
  return [...exams].sort(
    (a, b) =>
      a.date.localeCompare(b.date) ||
      a.startTime.localeCompare(b.startTime)
  );
}

export function hasExamConflict(first, second) {
  if (
    first.status === "cancelled" ||
    second.status === "cancelled"
  ) {
    return false;
  }

  return (
    first.date === second.date &&
    first.startTime < second.endTime &&
    first.endTime > second.startTime
  );
}

export function getCountdownLabel(days) {
  if (days === null) return "Not scheduled";
  if (days < 0) return `${Math.abs(days)} days ago`;
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";

  return `${days} days left`;
}