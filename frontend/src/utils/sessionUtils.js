
import { getLocalDate } from "./attendanceUtils";

import {
  getStudyStreak,
  getWeeklyActivity,
} from "./productivityUtils";

import {
  categoryColors,
  sessionCategories,
} from "../constants/sessionOptions";

export function getSessionStatistics(sessions = []) {
  const today = getLocalDate();

  const totalMinutes = sessions.reduce(
    (sum, session) =>
      sum + session.durationMinutes,
    0
  );

  const todaySessions = sessions.filter(
    (session) => session.date === today
  );

  const todayMinutes = todaySessions.reduce(
    (sum, session) =>
      sum + session.durationMinutes,
    0
  );

  const weeklyActivity =
    getWeeklyActivity(sessions);

  const weeklyMinutes = weeklyActivity.reduce(
    (sum, item) => sum + item.minutes,
    0
  );

  return {
    totalSessions: sessions.length,

    totalMinutes,

    todayMinutes,

    todaySessions: todaySessions.length,

    weeklyMinutes,

    weeklyActivity,

    streak: getStudyStreak(sessions),

    averageMinutes: sessions.length
      ? Math.round(totalMinutes / sessions.length)
      : 0,

    manualSessions: sessions.filter(
      (session) => session.source === "manual"
    ).length,

    pomodoroSessions: sessions.filter(
      (session) => session.source === "pomodoro"
    ).length,
  };
}

export function getStudyDistribution(sessions = []) {
  const categories = {};

  sessions.forEach((session) => {
    const category = session.category || "other";

    categories[category] =
      (categories[category] || 0) +
      session.durationMinutes;
  });

  const total = Object.values(categories).reduce(
    (sum, minutes) => sum + minutes,
    0
  );

  return Object.entries(categories)
    .map(([category, minutes]) => ({
      category,

      name:
        sessionCategories.find(
          (item) => item.value === category
        )?.label || category,

      minutes,

      percentage: total
        ? (minutes / total) * 100
        : 0,

      color:
        categoryColors[category] ||
        categoryColors.other,
    }))
    .sort((a, b) => b.minutes - a.minutes);
}

export function filterSessions(
  sessions = [],
  filters
) {
  const query = filters.search
    .trim()
    .toLowerCase();

  const today = getLocalDate();

  const weekStart = new Date();

  weekStart.setDate(
    weekStart.getDate() - 6
  );

  const monthStart = new Date();

  monthStart.setDate(
    monthStart.getDate() - 29
  );

  return sessions.filter((session) => {
    const matchesSearch =
      session.title.toLowerCase().includes(query) ||
      (session.notes || "")
        .toLowerCase()
        .includes(query);

    const matchesCategory =
      filters.category === "all" ||
      session.category === filters.category;

    const matchesSource =
      filters.source === "all" ||
      session.source === filters.source;

    let matchesPeriod = true;

    if (filters.period === "today") {
      matchesPeriod = session.date === today;
    }

    if (filters.period === "week") {
      matchesPeriod =
        session.date >= getLocalDate(weekStart) &&
        session.date <= today;
    }

    if (filters.period === "month") {
      matchesPeriod =
        session.date >= getLocalDate(monthStart) &&
        session.date <= today;
    }

    return (
      matchesSearch &&
      matchesCategory &&
      matchesSource &&
      matchesPeriod
    );
  });
}

export function sortSessions(sessions = []) {
  return [...sessions].sort(
    (a, b) =>
      b.date.localeCompare(a.date) ||
      b.id - a.id
  );
}
