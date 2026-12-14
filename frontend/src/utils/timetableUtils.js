import { weekDays } from "../constants/timetableOptions";

export function timeToMinutes(time) {
  const [hours, minutes] = time.split(":").map(Number);

  return hours * 60 + minutes;
}

export function isValidTime(time) {
  return typeof time === "string" &&
    /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
}

export function getClassDuration(startTime, endTime) {
  return timeToMinutes(endTime) -
    timeToMinutes(startTime);
}

export function getTodayDay(date = new Date()) {
  const index = (date.getDay() + 6) % 7;

  return weekDays[index].value;
}

export function getCurrentMinutes(date = new Date()) {
  return date.getHours() * 60 + date.getMinutes();
}

export function sortClasses(classes = []) {
  return [...classes].sort(
    (a, b) =>
      a.startTime.localeCompare(b.startTime)
  );
}

export function hasTimeConflict(first, second) {
  if (first.day !== second.day) return false;

  return (
    timeToMinutes(first.startTime) <
      timeToMinutes(second.endTime) &&

    timeToMinutes(first.endTime) >
      timeToMinutes(second.startTime)
  );
}

export function getClassStatus(entry, date = new Date()) {
  if (entry.day !== getTodayDay(date)) {
    return "scheduled";
  }

  const now = getCurrentMinutes(date);

  const start = timeToMinutes(entry.startTime);
  const end = timeToMinutes(entry.endTime);

  if (now >= end) return "completed";
  if (now >= start) return "ongoing";

  return "upcoming";
}

export function getTimetableStatistics(entries = []) {
  const totalMinutes = entries.reduce(
    (sum, entry) =>
      sum + getClassDuration(
        entry.startTime,
        entry.endTime
      ),
    0
  );

  return {
    totalClasses: entries.length,

    totalHours: totalMinutes / 60,

    activeDays: new Set(
      entries.map((entry) => entry.day)
    ).size,

    practicalClasses: entries.filter(
      (entry) => entry.type === "practical"
    ).length,
  };
}

export function getAttendanceSession(entry, entries) {
  const sameSubjectClasses = sortClasses(
    entries.filter(
      (item) =>
        item.subjectId === entry.subjectId &&
        item.day === entry.day &&
        item.semesterId === entry.semesterId
    )
  );

  return sameSubjectClasses.findIndex(
    (item) => item.id === entry.id
  ) + 1;
}