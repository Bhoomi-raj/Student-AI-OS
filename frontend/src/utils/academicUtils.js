
export function calculateAttendance(
  attendedClasses,
  totalClasses
) {
  if (totalClasses <= 0) {
    return null;
  }

  return (attendedClasses / totalClasses) * 100;
}

export function getAttendanceVariant(
  percentage,
  target = 75
) {
  if (percentage === null) return "neutral";

  if (percentage < target) return "danger";

  if (percentage < target + 5) return "warning";

  return "success";
}

export function calculateClassesNeeded(
  attendedClasses,
  totalClasses,
  target = 75
) {
  if (target <= 0 || target >= 100) {
    return null;
  }

  const ratio = target / 100;

  return Math.max(
    0,
    Math.ceil(
      (ratio * totalClasses - attendedClasses) /
      (1 - ratio)
    )
  );
}

export function calculateClassesCanMiss(
  attendedClasses,
  totalClasses,
  target = 75
) {
  if (target <= 0 || target > 100) {
    return null;
  }

  return Math.max(
    0,
    Math.floor(
      (attendedClasses * 100) / target -
      totalClasses
    )
  );
}

export function getSubjectById(subjects, subjectId) {
  return subjects.find(
    (subject) => subject.id === subjectId
  );
}
