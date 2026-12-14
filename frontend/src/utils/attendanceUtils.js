export function getLocalDate(date = new Date()) {
  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    date.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function formatAttendanceDate(date) {
  if (!isValidDate(date)) return "N/A";

  return new Date(`${date}T00:00:00`)
    .toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
}

export function isValidDate(value) {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return false;
  }

  const date = new Date(`${value}T00:00:00`);

  return (
    !Number.isNaN(date.getTime()) &&
    getLocalDate(date) === value
  );
}

export function getAttendanceSummary(subjects = []) {
  const totalClasses = subjects.reduce(
    (sum, subject) => sum + subject.totalClasses,
    0
  );

  const attendedClasses = subjects.reduce(
    (sum, subject) => sum + subject.attendedClasses,
    0
  );

  return {
    totalClasses,
    attendedClasses,

    missedClasses: totalClasses - attendedClasses,

    percentage:
      totalClasses > 0
        ? (attendedClasses / totalClasses) * 100
        : null,
  };
}