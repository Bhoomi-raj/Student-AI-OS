
import {
  calculatePriorityScore,
  validatePlannerSettings,
  timeToMinutes,
  minutesToTime,
} from "../utils/plannerUtils";

function positiveMinutes(value, fallback) {
  const minutes = Number(value);

  return Number.isFinite(minutes) && minutes > 0
    ? Math.max(1, Math.round(minutes))
    : fallback;
}

function getSubjectName(subjects, subjectId) {
  const subject = subjects.find(
    (item) => item.id === subjectId
  );

  return (
    subject?.name ||
    subject?.title ||
    "Subject"
  );
}

function buildActivities(
  productivity,
  academic,
  settings
) {
  const activities = [];

  const subjects = academic?.subjects || [];

  // 1. Pending tasks

  if (settings.includeTasks) {
    (productivity.tasks || [])
      .filter(
  (task) =>
    task.status === "pending" ||
    task.status === "in_progress"
)
      .forEach((task) => {
        activities.push({
          id: `task-${task.id}`,
          sourceId: task.id,
          source: "task",
          title: task.title,
          category: task.category || "other",
          priority: task.priority || "medium",
          deadline: task.dueDate || null,
          importance:
            task.category === "academic" ? 10 : 5,
          estimatedMinutes: positiveMinutes(
            task.estimatedMinutes,
            60
          ),
          reason: "Pending productivity task",
        });
      });
  }

  // 2. Upcoming exams

  if (settings.includeExams) {
    (academic?.exams || [])
      .filter((exam) => {
        const date = exam.date || exam.examDate;

        return (
          date &&
          date >= settings.date &&
          exam.status !== "completed" &&
          exam.status !== "cancelled"
        );
      })
      .forEach((exam) => {
        const subjectName = getSubjectName(
          subjects,
          exam.subjectId
        );

        const rawPreparation =
          exam.preparation ??
          exam.preparationProgress ??
          exam.preparationPercentage;

        const preparation =
          rawPreparation == null
            ? null
            : Number(rawPreparation);

        const preparationBonus =
          preparation !== null &&
          Number.isFinite(preparation)
            ? Math.round(
                Math.max(
                  0,
                  Math.min(100, 100 - preparation)
                ) * 0.15
              )
            : 0;

        activities.push({
          id: `exam-${exam.id}`,
          sourceId: exam.id,
          source: "exam",
          title: `${subjectName} Exam Preparation`,
          category: "academic",
          priority: "high",
          deadline: exam.date || exam.examDate,
          importance: 20,
          preparationBonus,
          estimatedMinutes: 120,
          reason: "Upcoming examination",
        });
      });
  }

  // 3. Pending assignments

  if (settings.includeAssignments) {
    (academic?.assignments || [])
      .filter(
        (assignment) =>
          ![
            "submitted",
            "graded",
            "completed",
            "cancelled",
          ].includes(assignment.status)
      )
      .forEach((assignment) => {
        activities.push({
          id: `assignment-${assignment.id}`,
          sourceId: assignment.id,
          source: "assignment",
          title: assignment.title,
          category: "academic",
          priority: assignment.priority || "medium",
          deadline:
            assignment.dueDate ||
            assignment.deadline ||
            null,
          importance: 15,
          estimatedMinutes: positiveMinutes(
            assignment.estimatedMinutes,
            90
          ),
          reason: "Pending academic assignment",
        });
      });
  }

  // 4. Subject revision

  if (settings.includeRevision) {
    subjects.forEach((subject) => {
      const total = Number(subject.totalClasses);
      const attended = Number(subject.attendedClasses);

      const attendance =
        total > 0 && Number.isFinite(attended)
          ? attended / total * 100
          : null;

      const attendanceTarget =
        academic?.attendanceTarget || 75;

      const marks = (academic?.marks || []).filter(
        (mark) => mark.subjectId === subject.id
      );

      let obtained = 0;
      let maximum = 0;

      marks.forEach((mark) => {
        const score = Number(
          mark.marksObtained ??
          mark.obtainedMarks ??
          mark.obtained
        );

        const max = Number(
          mark.maxMarks ??
          mark.totalMarks ??
          mark.maximumMarks
        );

        if (
          Number.isFinite(score) &&
          Number.isFinite(max) &&
          max > 0 &&
          score >= 0 &&
          score <= max
        ) {
          obtained += score;
          maximum += max;
        }
      });

      const performance =
        maximum > 0
          ? obtained / maximum * 100
          : null;

      const lowAttendance =
        attendance !== null &&
        attendance < attendanceTarget;

      const weakPerformance =
        performance !== null &&
        performance < 60;

      if (!lowAttendance && !weakPerformance) {
        return;
      }

      activities.push({
        id: `revision-${subject.id}`,
        sourceId: subject.id,
        source: "revision",
        title: `${subject.name || subject.title || "Subject"} Revision`,
        category: "academic",
        priority: "medium",
        deadline: null,
        importance: 15,
        attendanceBonus: lowAttendance ? 10 : 0,
        performanceBonus: weakPerformance ? 15 : 0,
        estimatedMinutes: 60,
        reason: weakPerformance
          ? "Improve subject performance"
          : "Catch up on potentially missed material",
      });
    });
  }

  return activities.map((activity) => ({
    ...activity,
    score: calculatePriorityScore(
      activity,
      settings
    ),
    remainingMinutes: activity.estimatedMinutes,
  }));
}

export function generateStudyPlan(
  productivity,
  academic,
  settings
) {
  validatePlannerSettings(settings);

  const activities = buildActivities(
    productivity,
    academic,
    settings
  ).sort((a, b) => b.score - a.score);

  const availableMinutes = Math.round(
    Number(settings.availableHours) * 60
  );

  const blockMinutes = Number(settings.blockMinutes);
  const breakMinutes = Number(settings.breakMinutes);

  const start = timeToMinutes(settings.startTime);
  const end = start + availableMinutes;

  let cursor = start;
  let blockId = 1;

  const blocks = [];

  while (cursor < end) {
    const activity = activities.find(
      (item) => item.remainingMinutes > 0
    );

    if (!activity) break;

    // Add a break before every subsequent study block.

    if (blocks.length > 0) {
      if (end - cursor <= breakMinutes) {
        break;
      }

      blocks.push({
        id: blockId++,
        type: "break",
        title: "Short Break",
        startTime: minutesToTime(cursor),
        endTime: minutesToTime(
          cursor + breakMinutes
        ),
        durationMinutes: breakMinutes,
      });

      cursor += breakMinutes;
    }

    const duration = Math.min(
      blockMinutes,
      activity.remainingMinutes,
      end - cursor
    );

    if (duration <= 0) break;

    blocks.push({
      id: blockId++,
      type: "study",
      title: activity.title,
      source: activity.source,
      sourceId: activity.sourceId,
      category: activity.category,
      priority: activity.priority,
      score: activity.score,
      reason: activity.reason,
      startTime: minutesToTime(cursor),
      endTime: minutesToTime(cursor + duration),
      durationMinutes: duration,
      completed: false,
      completedAt: null,
    });

    cursor += duration;

    activity.remainingMinutes -= duration;
  }

  return {
    date: settings.date,
    settings: { ...settings },
    availableMinutes,
    blocks,

    unscheduled: activities
      .filter(
        (activity) => activity.remainingMinutes > 0
      )
      .map((activity) => ({
        id: activity.id,
        title: activity.title,
        remainingMinutes: activity.remainingMinutes,
        score: activity.score,
      })),

    generatedAt: new Date().toISOString(),
  };
}
