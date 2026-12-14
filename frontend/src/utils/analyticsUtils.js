
import {
  calculateAttendance,
} from "./academicUtils";

export function getSubjectAnalytics(
  subjects = [],
  target = 75
) {
  return subjects.map((subject) => {
    const attendance = calculateAttendance(
      subject.attendedClasses,
      subject.totalClasses
    );

    let risk = "safe";

    if (attendance === null) {
      risk = "unknown";
    } else if (attendance < target) {
      risk = "high";
    } else if (attendance < target + 5) {
      risk = "medium";
    }

    const classesNeeded =
      attendance !== null &&
      attendance < target &&
      target < 100
        ? Math.max(
            0,
            Math.ceil(
              (
                target * subject.totalClasses -
                100 * subject.attendedClasses
              ) / (100 - target)
            )
          )
        : null;

    return {
      ...subject,
      attendance,
      risk,
      classesNeeded,
    };
  });
}

export function getExamAnalytics(exams = []) {
  const upcoming = exams.filter(
    (exam) => exam.status === "upcoming"
  );

  const tracked = upcoming.filter(
    (exam) =>
      Number.isFinite(exam.preparation) &&
      exam.preparation >= 0 &&
      exam.preparation <= 100
  );

  const averagePreparation = tracked.length
    ? tracked.reduce(
        (sum, exam) => sum + exam.preparation,
        0
      ) / tracked.length
    : null;

  return {
    total: exams.length,
    upcoming: upcoming.length,
    averagePreparation,
    lowPreparation: tracked.filter(
      (exam) => exam.preparation < 50
    ).length,
    exams: tracked,
  };
}

export function getAssignmentAnalytics(
  assignments = []
) {
  const completed = assignments.filter(
    (item) =>
      ["completed", "submitted"].includes(
        item.status
      )
  ).length;

  const overdue = assignments.filter(
    (item) => item.status === "overdue"
  ).length;

  const pending =
    assignments.length - completed - overdue;

  return {
    total: assignments.length,
    completed,
    pending,
    overdue,

    completionRate: assignments.length
      ? (completed / assignments.length) * 100
      : null,
  };
}

export function getAcademicAnalytics(data) {
  const subjects = data?.subjects ?? [];
  const exams = data?.exams ?? [];
  const assignments = data?.assignments ?? [];

  const target = data?.attendanceTarget ?? 75;

  const subjectAnalytics = getSubjectAnalytics(
    subjects,
    target
  );

  const totalClasses = subjects.reduce(
    (sum, subject) =>
      sum + subject.totalClasses,
    0
  );

  const attendedClasses = subjects.reduce(
    (sum, subject) =>
      sum + subject.attendedClasses,
    0
  );

  return {
    attendance: totalClasses
      ? (attendedClasses / totalClasses) * 100
      : null,

    cgpa: data?.statistics?.cgpa ?? null,

    attendanceTarget: target,

    totalSubjects: subjects.length,

    highRiskSubjects: subjectAnalytics.filter(
      (item) => item.risk === "high"
    ).length,

    mediumRiskSubjects: subjectAnalytics.filter(
      (item) => item.risk === "medium"
    ).length,

    subjects: subjectAnalytics,

    exams: getExamAnalytics(exams),

    assignments:
      getAssignmentAnalytics(assignments),
  };
}

export function generateAcademicInsights(
  analytics,
  semesters = [],
  subjects = []
) {
  const insights = [];

  analytics.subjects
    .filter((subject) => subject.risk === "high")
    .forEach((subject) => {
      insights.push({
        id: `attendance-${subject.id}`,
        type: "danger",
        title: `${subject.name}: Attendance Risk`,
        description:
          subject.classesNeeded !== null
            ? `Attend the next ${subject.classesNeeded} consecutive classes to reach the attendance target.`
            : "Your attendance is below the required target.",
        path: "/academics/attendance",
      });
    });

  analytics.subjects
    .filter((subject) => subject.risk === "medium")
    .forEach((subject) => {
      insights.push({
        id: `warning-${subject.id}`,
        type: "warning",
        title: `${subject.name}: Monitor Attendance`,
        description:
          "Your attendance is close to the minimum requirement. Avoid unnecessary absences.",
        path: "/academics/attendance",
      });
    });

  analytics.exams.exams
    .filter((exam) => exam.preparation < 50)
    .forEach((exam) => {
      const subject = subjects.find(
        (item) => item.id === exam.subjectId
      );

      insights.push({
        id: `exam-${exam.id}`,
        type: "warning",
        title: `${subject?.name ?? "Exam"} Preparation`,
        description:
          `Preparation is currently ${exam.preparation}%. Schedule additional revision sessions.`,
        path: "/academics/exams",
      });
    });

  if (analytics.assignments.overdue > 0) {
    insights.push({
      id: "overdue-assignments",
      type: "danger",
      title: "Overdue Assignments",
      description:
        `You have ${analytics.assignments.overdue} overdue assignments.`,
      path: "/academics/assignments",
    });
  }

  if (analytics.assignments.pending > 0) {
    insights.push({
      id: "pending-assignments",
      type: "info",
      title: "Assignment Workload",
      description:
        `${analytics.assignments.pending} assignments are not yet completed. Plan your workload accordingly.`,
      path: "/academics/assignments",
    });
  }

  const completed = semesters
    .filter(
      (semester) =>
        semester.status === "completed" &&
        Number.isFinite(semester.sgpa)
    )
    .sort((a, b) => a.number - b.number);

  if (completed.length >= 2) {
    const latest = completed.at(-1);
    const previous = completed.at(-2);

    const improvement =
      latest.sgpa - previous.sgpa;

    if (improvement > 0) {
      insights.push({
        id: "sgpa-improvement",
        type: "success",
        title: "Improving Academic Performance",
        description:
          `Your latest completed semester SGPA improved by ${improvement.toFixed(2)} points.`,
        path: "/academics/semesters",
      });
    }
  }

  const priority = {
    danger: 0,
    warning: 1,
    info: 2,
    success: 3,
  };

  return insights.sort(
    (a, b) =>
      priority[a.type] - priority[b.type]
  );
}
