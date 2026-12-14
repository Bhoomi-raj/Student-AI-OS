export function isValidAcademicYear(value) {
  if (!/^\d{4}-\d{4}$/.test(value)) {
    return false;
  }

  const [start, end] = value.split("-").map(Number);

  return start >= 1900 && end === start + 1;
}

export function getSemesterStatistics(
  semesters = []
) {
  const activeSemester = semesters.find(
    (item) => item.status === "active"
  );

  const completed = semesters.filter(
    (item) => item.status === "completed"
  );

  const upcoming = semesters.filter(
    (item) => item.status === "upcoming"
  );

  return {
    total: semesters.length,
    activeSemester,
    completed: completed.length,
    upcoming: upcoming.length,
  };
}

export function getSemesterStatusVariant(status) {
  const variants = {
    active: "primary",
    completed: "success",
    upcoming: "warning",
  };

  return variants[status] || "neutral";
}

export function sortSemesters(semesters = []) {
  return [...semesters].sort(
    (a, b) => b.number - a.number
  );
}

export function getDefaultAcademicYear() {
  const date = new Date();

  const year =
    date.getMonth() >= 6
      ? date.getFullYear()
      : date.getFullYear() - 1;

  return `${year}-${year + 1}`;
}