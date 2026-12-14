
export function timeToMinutes(time) {
  const [hours, minutes] = time.split(":").map(Number);

  return hours * 60 + minutes;
}

export function minutesToTime(minutes) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;

  return `${String(hours).padStart(2, "0")}:${String(
    mins
  ).padStart(2, "0")}`;
}

export function getDaysRemaining(date) {
  if (!date) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const deadline = new Date(`${date}T00:00:00`);

  if (Number.isNaN(deadline.getTime())) {
    return null;
  }

  return Math.round(
    (deadline - today) / 86400000
  );
}

export function calculateStudyPriority(activity) {
  let score = 0;

  if (activity.priority === "high") score += 40;
  else if (activity.priority === "medium") score += 25;
  else score += 10;

  const days = getDaysRemaining(activity.deadline);

  if (days !== null) {
    if (days <= 0) score += 60;
    else if (days <= 2) score += 50;
    else if (days <= 7) score += 30;
    else if (days <= 14) score += 15;
  }

  if (activity.preparation != null) {
    score += Math.max(
      0,
      Math.min(100, 100 - activity.preparation)
    ) * 0.4;
  }

  if (activity.type === "exam") score += 20;

  if (activity.type === "revision") score += 15;

  return Math.round(score);
}

export function validatePlannerSettings(settings) {
  const hours = Number(settings.hours);
  const blockDuration = Number(settings.blockDuration);
  const breakDuration = Number(settings.breakDuration);

  if (
    !Number.isFinite(hours) ||
    hours < 1 ||
    hours > 12
  ) {
    return "Study duration must be between 1 and 12 hours.";
  }

  if (
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(
      settings.startTime
    )
  ) {
    return "Enter a valid starting time.";
  }

  if (![25, 30, 45, 50, 60, 90].includes(blockDuration)) {
    return "Invalid study block duration.";
  }

  if (![5, 10, 15, 20].includes(breakDuration)) {
    return "Invalid break duration.";
  }

  if (
    timeToMinutes(settings.startTime) +
      Math.round(hours * 60) >
    1440
  ) {
    return "The schedule cannot extend beyond midnight.";
  }

  return "";
}

export function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;

  return hours
    ? `${hours}h ${remaining}m`
    : `${remaining}m`;
}
