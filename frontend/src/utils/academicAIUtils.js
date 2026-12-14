import {
  academicAIThresholds,
} from "../constants/academicAIOptions";

import { getLocalDate } from "./attendanceUtils";

// ATTENDANCE RECOVERY

export function calculateAttendanceRecovery(
  attended,
  total,
  target = 75
) {
  attended = Number(attended);
  total = Number(total);
  target = Number(target);

  if (
    !Number.isInteger(attended) ||
    !Number.isInteger(total) ||
    !Number.isFinite(target) ||
    attended < 0 ||
    total < 0 ||
    attended > total ||
    target <= 0 ||
    target > 100
  ) {
    return null;
  }

  if (total === 0) {
    return {
      percentage: null,
      classesNeeded: 1,
      classesCanMiss: 0,
      status: "unrecorded",
    };
  }

  const percentage = (attended / total) * 100;

  const ratio = target / 100;

  const classesNeeded =
    percentage >= target
      ? 0
      : target === 100
        ? null
        : Math.max(
            0,
            Math.ceil(
              (ratio * total - attended) /
                (1 - ratio) - 1e-9
            )
          );

  const classesCanMiss = Math.max(
    0,
    Math.floor(attended / ratio - total + 1e-9)
  );

  return {
    percentage: Number(percentage.toFixed(2)),
    classesNeeded,
    classesCanMiss,
    status:
      percentage < target
        ? "high"
        : percentage <
            target +
              academicAIThresholds.attendanceWarningMargin
          ? "medium"
          : "low",
  };
}

// ATTENDANCE ANALYSIS

export function analyzeAttendance(context) {
  if (!context) return [];

  return (context.subjectAttendance || [])
    .map((subject) => ({
      ...subject,

      recovery: calculateAttendanceRecovery(
        subject.attendedClasses,
        subject.totalClasses,
        context.attendanceTarget ?? 75
      ),
    }))
    .sort(
      (a, b) =>
        (a.recovery?.percentage ?? 101) -
        (b.recovery?.percentage ?? 101)
    );
}

// SUBJECT PERFORMANCE

export function analyzeSubjectPerformance(context) {
  if (!context) return [];

  const subjects = new Map();

  for (const mark of context.marks || []) {
    if (
      mark.obtainedMarks == null ||
      mark.totalMarks == null
    ) {
      continue;
    }

    const obtained = Number(mark.obtainedMarks);
    const total = Number(mark.totalMarks);

    if (
      !Number.isFinite(obtained) ||
      !Number.isFinite(total) ||
      total <= 0 ||
      obtained < 0 ||
      obtained > total
    ) {
      continue;
    }

    const name = mark.subject || "Unknown Subject";

    const current = subjects.get(name) || {
      subject: name,
      obtained: 0,
      total: 0,
    };

    current.obtained += obtained;
    current.total += total;

    subjects.set(name, current);
  }

  return [...subjects.values()]
    .map((subject) => {
      const percentage =
        (subject.obtained / subject.total) * 100;

      return {
        ...subject,
        percentage: Number(percentage.toFixed(2)),
        risk:
          percentage <
          academicAIThresholds.weakSubjectPercentage
            ? "high"
            : percentage <
                academicAIThresholds.averageSubjectPercentage
              ? "medium"
              : "low",
      };
    })
    .sort((a, b) => a.percentage - b.percentage);
}

// DAYS REMAINING

export function getExamDaysRemaining(date) {
  if (
    typeof date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date)
  ) {
    return null;
  }

  const examDate = Date.parse(`${date}T00:00:00Z`);

  const today = Date.parse(
    `${getLocalDate()}T00:00:00Z`
  );

  if (!Number.isFinite(examDate)) return null;

  return Math.round(
    (examDate - today) / 86400000
  );
}

// EXAM PRIORITIZATION

export function analyzeExams(context) {
  if (!context) return [];

  return (context.upcomingExams || [])
    .map((exam) => {
      const daysRemaining =
        getExamDaysRemaining(exam.date);

      const preparation =
        exam.preparation == null
          ? null
          : Number(exam.preparation);

      const validPreparation =
        Number.isFinite(preparation) &&
        preparation >= 0 &&
        preparation <= 100
          ? preparation
          : null;

      let urgency = 10;

      if (daysRemaining !== null) {
        if (daysRemaining <= 3) urgency = 60;
        else if (daysRemaining <= 7) urgency = 40;
        else if (daysRemaining <= 14) urgency = 25;
      }

      const preparationRisk =
        validPreparation === null
          ? 20
          : (100 - validPreparation) * 0.4;

      const priorityScore = Math.round(
        urgency + preparationRisk
      );

      return {
        ...exam,
        daysRemaining,
        preparation: validPreparation,
        priorityScore,

        risk:
          priorityScore >= 75
            ? "high"
            : priorityScore >= 45
              ? "medium"
              : "low",
      };
    })
    .filter(
      (exam) =>
        exam.daysRemaining !== null &&
        exam.daysRemaining >= 0
    )
    .sort(
      (a, b) => b.priorityScore - a.priorityScore
    );
}

// CGPA TARGET CALCULATOR

export function calculateRequiredSGPA({
  currentCGPA,
  completedCredits,
  upcomingCredits,
  targetCGPA,
}) {
  if (
    [currentCGPA, completedCredits, upcomingCredits, targetCGPA]
      .some((value) => value === "" || value == null)
  ) {
    return null;
  }

  currentCGPA = Number(currentCGPA);
  completedCredits = Number(completedCredits);
  upcomingCredits = Number(upcomingCredits);
  targetCGPA = Number(targetCGPA);

  const values = [
    currentCGPA,
    completedCredits,
    upcomingCredits,
    targetCGPA,
  ];

  if (
    !values.every(Number.isFinite) ||
    currentCGPA < 0 ||
    currentCGPA > 10 ||
    targetCGPA < 0 ||
    targetCGPA > 10 ||
    completedCredits < 0 ||
    upcomingCredits <= 0
  ) {
    return null;
  }

  const totalCredits =
    completedCredits + upcomingCredits;

  const requiredSGPA =
    (
      targetCGPA * totalCredits -
      currentCGPA * completedCredits
    ) / upcomingCredits;

  const maximumCGPA =
    (
      currentCGPA * completedCredits +
      10 * upcomingCredits
    ) / totalCredits;

  return {
    requiredSGPA: Math.max(
      0,
      Math.ceil(requiredSGPA * 100 - 1e-9) / 100
    ),

    achievable: requiredSGPA <= 10 + 1e-9,

    maximumCGPA: Number(maximumCGPA.toFixed(2)),
  };
}

// ACADEMIC RISK ANALYSIS

export function analyzeAcademicRisks(context) {
  if (!context) return [];

  const risks = [];

  analyzeAttendance(context).forEach((subject) => {
    if (subject.recovery?.status === "high") {
      risks.push({
        type: "attendance",
        title: `Low attendance in ${subject.name}`,
        description:
          `Current attendance is ${subject.recovery.percentage}%.`,
        level: "high",
      });
    }
  });

  analyzeSubjectPerformance(context).forEach(
    (subject) => {
      if (subject.risk !== "low") {
        risks.push({
          type: "performance",
          title: `${subject.subject} performance`,
          description:
            `Recorded marks percentage: ${subject.percentage}%.`,
          level: subject.risk,
        });
      }
    }
  );

  analyzeExams(context).forEach((exam) => {
    if (exam.risk !== "low") {
      risks.push({
        type: "exam",
        title: `${exam.subject} examination`,
        description:
          `Exam in ${exam.daysRemaining} day(s).`,
        level: exam.risk,
      });
    }
  });

  const order = { high: 0, medium: 1, low: 2 };

  return risks.sort(
    (a, b) => order[a.level] - order[b.level]
  );
}

// RECOMMENDATIONS

export function generateAcademicRecommendations(
  context
) {
  if (!context) return [];

  const recommendations = [];

  const attendance = analyzeAttendance(context);

  const weakSubjects =
    analyzeSubjectPerformance(context);

  const exams = analyzeExams(context);

  attendance
    .filter(
      (subject) =>
        subject.recovery?.status === "high"
    )
    .forEach((subject) => {
      const needed = subject.recovery.classesNeeded;

      recommendations.push(
        needed === null
          ? `${subject.name}: The current target cannot be recovered through future attendance alone.`
          : `Attend the next ${needed} consecutive classes of ${subject.name} to reach your attendance target.`
      );
    });

  weakSubjects
    .filter((subject) => subject.risk === "high")
    .forEach((subject) => {
      recommendations.push(
        `Allocate additional revision and practice time to ${subject.subject}.`
      );
    });

  if (exams.length) {
    recommendations.push(
      `Prioritize ${exams[0].subject} based on examination urgency and preparation.`
    );
  }

  if (context.pendingAssignments?.length) {
    recommendations.push(
      `Review your ${context.pendingAssignments.length} pending assignments and prioritize approaching deadlines.`
    );
  }

  if (!recommendations.length) {
    recommendations.push(
      "No immediate problems were identified in the available records. Continue monitoring your academic progress."
    );
  }

  return recommendations;
}