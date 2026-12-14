
import { getLocalDate } from "./attendanceUtils";

import {
  getDSAStatistics,
} from "./careerUtils";

export function getDSAStreak(problems = []) {
  const dates = new Set(
    problems
      .filter(
        (problem) =>
          problem.status === "solved" &&
          problem.solvedDate
      )
      .map((problem) => problem.solvedDate)
  );

  const cursor = new Date();

  if (!dates.has(getLocalDate(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;

  while (dates.has(getLocalDate(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

export function getDSAActivity(problems = []) {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date();

    date.setDate(date.getDate() - (6 - index));

    const localDate = getLocalDate(date);

    return {
      date: localDate,

      day: date.toLocaleDateString("en-IN", {
        weekday: "short",
      }),

      solved: problems.filter(
        (problem) =>
          problem.status === "solved" &&
          problem.solvedDate === localDate
      ).length,
    };
  });
}

export function getDSATrackerStatistics(dsa = {}) {
  const problems = dsa.problems || [];

  const counts = getDSAStatistics(dsa);

  return {
    ...counts,

    logged: problems.length,

    attempted: problems.filter(
      (problem) => problem.status === "attempted"
    ).length,

    unsolved: problems.filter(
      (problem) => problem.status === "unsolved"
    ).length,

    bookmarked: problems.filter(
      (problem) => problem.bookmarked
    ).length,

    revision: problems.filter(
      (problem) => problem.needsRevision
    ).length,

    todaySolved: problems.filter(
      (problem) =>
        problem.status === "solved" &&
        problem.solvedDate === getLocalDate()
    ).length,

    streak: getDSAStreak(problems),

    activity: getDSAActivity(problems),
  };
}

export function filterDSAProblems(
  problems = [],
  filters = {}
) {
  const search = (filters.search || "")
    .trim()
    .toLowerCase();

  return problems.filter((problem) => {
    if (
      search &&
      !`${problem.title} ${problem.topic}`
        .toLowerCase()
        .includes(search)
    ) {
      return false;
    }

    for (const key of [
      "platform",
      "difficulty",
      "topic",
      "status",
    ]) {
      if (
        filters[key] &&
        filters[key] !== "all" &&
        problem[key] !== filters[key]
      ) {
        return false;
      }
    }

    if (filters.bookmarked && !problem.bookmarked) {
      return false;
    }

    if (filters.revision && !problem.needsRevision) {
      return false;
    }

    return true;
  });
}

export function sortDSAProblems(problems = []) {
  return [...problems].sort(
    (a, b) =>
      (b.date || "").localeCompare(a.date || "") ||
      b.id - a.id
  );
}

export function getTopicStatistics(dsa = {}) {
  const problems = dsa.problems || [];

  return (dsa.topics || []).map((topic) => {
    const topicProblems = problems.filter(
      (problem) => problem.topic === topic.name
    );

    return {
      ...topic,

      total: topicProblems.length,

      solved: topicProblems.filter(
        (problem) => problem.status === "solved"
      ).length,
    };
  });
}
