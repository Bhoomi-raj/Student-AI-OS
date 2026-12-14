import {
  modeDurationKeys,
} from "../constants/focusOptions";

export function formatTimer(seconds) {
  const safeSeconds = Math.max(
    0,
    Math.ceil(seconds)
  );

  const minutes = Math.floor(safeSeconds / 60);
  const remaining = safeSeconds % 60;

  return (
    `${String(minutes).padStart(2, "0")}:` +
    `${String(remaining).padStart(2, "0")}`
  );
}

export function getModeDuration(mode, settings) {
  return settings[modeDurationKeys[mode]] * 60;
}

export function getRemainingSeconds(endTime) {
  return Math.max(
    0,
    Math.ceil((endTime - Date.now()) / 1000)
  );
}

export function getTimerProgress(remaining, total) {
  if (total <= 0) return 0;

  return Math.max(
    0,
    Math.min(
      100,
      ((total - remaining) / total) * 100
    )
  );
}

export function validateFocusSettings(settings) {
  const fields = [
    ["focusDuration", 1, 120],
    ["shortBreakDuration", 1, 30],
    ["longBreakDuration", 1, 60],
    ["sessionsBeforeLongBreak", 1, 10],
  ];

  for (const [field, min, max] of fields) {
    const value = Number(settings[field]);

    if (
      !Number.isInteger(value) ||
      value < min ||
      value > max
    ) {
      throw new Error(
        `${field} must be between ${min} and ${max}`
      );
    }
  }
}