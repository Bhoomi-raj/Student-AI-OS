
import { getLocalDate } from "./attendanceUtils";

export function isValidReminderTime(time) {
  return (
    typeof time === "string" &&
    /^([01]\d|2[0-3]):[0-5]\d$/.test(time)
  );
}

export function getReminderDateTime(reminder) {
  return new Date(
    `${reminder.date}T${reminder.time}:00`
  );
}

export function getLocalTime(date = new Date()) {
  const hours = String(
    date.getHours()
  ).padStart(2, "0");

  const minutes = String(
    date.getMinutes()
  ).padStart(2, "0");

  return `${hours}:${minutes}`;
}

export function getReminderStatus(
  reminder,
  now = new Date()
) {
  if (reminder.status === "completed") {
    return "completed";
  }

  const scheduled = getReminderDateTime(reminder);

  if (scheduled.getTime() <= now.getTime()) {
    return "overdue";
  }

  if (reminder.date === getLocalDate(now)) {
    return "today";
  }

  return "upcoming";
}

export function getReminderStatistics(
  reminders = [],
  now = new Date()
) {
  const statistics = {
    total: reminders.length,
    pending: 0,
    today: 0,
    upcoming: 0,
    overdue: 0,
    completed: 0,
  };

  reminders.forEach((reminder) => {
    const status = getReminderStatus(reminder, now);

    statistics[status]++;

    if (status !== "completed") {
      statistics.pending++;
    }
  });

  return statistics;
}

export function formatReminderDateTime(reminder) {
  return getReminderDateTime(reminder)
    .toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
}

export function getReminderTimeLabel(
  reminder,
  now = new Date()
) {
  const status = getReminderStatus(reminder, now);

  if (status === "completed") {
    return "Completed";
  }

  const difference =
    getReminderDateTime(reminder).getTime() -
    now.getTime();

  const minutes = Math.ceil(
    Math.abs(difference) / 60000
  );

  if (difference <= 0) {
    if (minutes < 60) {
      return `${minutes} min overdue`;
    }

    if (minutes < 1440) {
      return `${Math.floor(minutes / 60)} hr overdue`;
    }

    return `${Math.floor(minutes / 1440)} day(s) overdue`;
  }

  if (minutes < 60) {
    return `Due in ${minutes} min`;
  }

  if (minutes < 1440) {
    return `Due in ${Math.floor(minutes / 60)} hr`;
  }

  return `Due in ${Math.floor(minutes / 1440)} day(s)`;
}

export function filterReminders(
  reminders = [],
  filters,
  now = new Date()
) {
  const query = filters.search.trim().toLowerCase();

  return reminders.filter((reminder) => {
    const status = getReminderStatus(reminder, now);

    const matchesSearch =
      reminder.title.toLowerCase().includes(query) ||
      (reminder.description || "")
        .toLowerCase()
        .includes(query);

    const matchesCategory =
      filters.category === "all" ||
      reminder.category === filters.category;

    const matchesPriority =
      filters.priority === "all" ||
      reminder.priority === filters.priority;

    const matchesStatus =
      filters.status === "all" ||
      (
        filters.status === "pending"
          ? status !== "completed"
          : status === filters.status
      );

    return (
      matchesSearch &&
      matchesCategory &&
      matchesPriority &&
      matchesStatus
    );
  });
}

export function sortReminders(reminders = []) {
  return [...reminders].sort((a, b) => {
    const completedDifference =
      Number(a.status === "completed") -
      Number(b.status === "completed");

    return (
      completedDifference ||
      getReminderDateTime(a).getTime() -
      getReminderDateTime(b).getTime()
    );
  });
}
