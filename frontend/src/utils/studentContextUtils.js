
import { modeContextMap } from "../constants/contextOptions";

import { getLocalDate } from "./attendanceUtils";

function toNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

// ACADEMIC CONTEXT

export function normalizeAcademicContext(data) {
  if (!data) return null;

  const subjects = data.subjects || [];

  const totalClasses = subjects.reduce(
    (sum, subject) =>
      sum + toNumber(subject.totalClasses),
    0
  );

  const attendedClasses = subjects.reduce(
    (sum, subject) =>
      sum + toNumber(subject.attendedClasses),
    0
  );

  const attendanceTarget =
    data.attendanceTarget ?? 75;

  const subjectAttendance = subjects.map(
    (subject) => {
      const total = toNumber(subject.totalClasses);
      const attended = toNumber(
        subject.attendedClasses
      );

      return {
        name: subject.name,
        totalClasses: total,
        attendedClasses: attended,
        attendance:
          total > 0
            ? Number(
                ((attended / total) * 100).toFixed(2)
              )
            : null,
      };
    }
  );

  const lowAttendanceSubjects =
    subjectAttendance.filter(
      (subject) =>
        subject.attendance !== null &&
        subject.attendance < attendanceTarget
    );

  const today = getLocalDate();

  const upcomingExams = (data.exams || [])
    .filter((exam) => {
      const date = exam.date || exam.examDate;

      return date && date >= today;
    })
    .sort((a, b) =>
      String(a.date || a.examDate).localeCompare(
        String(b.date || b.examDate)
      )
    )
    .slice(0, 5)
    .map((exam) => ({
      title: exam.title || exam.name || "Exam",
      subject:
        subjects.find(
          (subject) => subject.id === exam.subjectId
        )?.name || exam.subjectName || "Subject",
      date: exam.date || exam.examDate,
      preparation:
        exam.preparation ??
        exam.preparationProgress ??
        null,
    }));

  return {
    semester: data.semester?.name || null,

    cgpa: data.cgpa ?? null,

    totalSubjects: subjects.length,

    attendance:
      totalClasses > 0
        ? Number(
            (
              (attendedClasses / totalClasses) *
              100
            ).toFixed(2)
          )
        : null,

    attendanceTarget,

    subjectAttendance,

    lowAttendanceSubjects,

    upcomingExams,

    pendingAssignments: (data.assignments || [])
      .filter(
        (assignment) =>
          !["submitted", "graded", "completed"].includes(
            assignment.status
          )
      )
      .map((assignment) => ({
        title: assignment.title,
        dueDate: assignment.dueDate,
        priority: assignment.priority,
      })),

    marks: (data.marks || []).map((mark) => ({
      subject:
        subjects.find(
          (subject) => subject.id === mark.subjectId
        )?.name || "Subject",
      obtainedMarks:
        mark.obtainedMarks ?? mark.marksObtained,
      totalMarks:
        mark.totalMarks ?? mark.maxMarks,
    })),
  };
}

// PRODUCTIVITY CONTEXT

export function normalizeProductivityContext(data) {
  if (!data) return null;

  const tasks = data.tasks || [];
  const sessions = data.studySessions || [];
  const goals = data.goals || [];

  const today = getLocalDate();

  const pendingTasks = tasks.filter(
    (task) => task.status !== "completed"
  );

  const completedTasks = tasks.filter(
    (task) => task.status === "completed"
  );

  const todayStudyMinutes = sessions
    .filter((session) => session.date === today)
    .reduce(
      (sum, session) =>
        sum + toNumber(session.durationMinutes),
      0
    );

  const totalStudyMinutes = sessions.reduce(
    (sum, session) =>
      sum + toNumber(session.durationMinutes),
    0
  );

  return {
    totalTasks: tasks.length,

    completedTasks: completedTasks.length,

    pendingTasks: pendingTasks.length,

    highPriorityTasks: pendingTasks
      .filter((task) => task.priority === "high")
      .map((task) => ({
        title: task.title,
        dueDate: task.dueDate,
        estimatedMinutes: task.estimatedMinutes,
      })),

    overdueTasks: pendingTasks
      .filter(
        (task) =>
          task.dueDate && task.dueDate < today
      )
      .map((task) => ({
        title: task.title,
        dueDate: task.dueDate,
      })),

    todayStudyMinutes,

    totalStudyMinutes,

    dailyStudyGoal:
      data.settings?.dailyStudyGoal ?? null,

    activeGoals: goals
      .filter((goal) => goal.status !== "completed")
      .map((goal) => ({
        title: goal.title,
        currentValue: goal.currentValue,
        targetValue: goal.targetValue,
        unit: goal.unit,
        deadline: goal.deadline,
      })),
  };
}

// CAREER CONTEXT

export function normalizeCareerContext(data) {
  if (!data) return null;

  const skills = data.skills || [];
  const projects = data.projects || [];
  const applications = data.applications || [];

  const baseline = data.dsa?.baseline || {};

  const baselineSolved =
    toNumber(baseline.easy) +
    toNumber(baseline.medium) +
    toNumber(baseline.hard);

  const solvedProblems = (
    data.dsa?.problems || []
  ).filter(
    (problem) =>
      problem.status === "solved" ||
      problem.solved === true
  );

  return {
    targetRole:
      data.settings?.targetRole || null,

    targetOpportunity:
      data.settings?.targetOpportunity || null,

    totalSkills: skills.length,

    skills: skills.map((skill) => ({
      name: skill.name,
      proficiency: skill.proficiency,
      targetProficiency: skill.targetProficiency,
    })),

    skillGaps: skills
      .filter(
        (skill) =>
          toNumber(skill.proficiency) <
          toNumber(skill.targetProficiency)
      )
      .map((skill) => ({
        name: skill.name,
        gap:
          toNumber(skill.targetProficiency) -
          toNumber(skill.proficiency),
      }))
      .sort((a, b) => b.gap - a.gap),

    dsaSolved:
      baselineSolved + solvedProblems.length,

    dsaTarget:
      data.settings?.targetDSAProblems ?? null,

    weakDSATopics: (data.dsa?.topics || [])
      .filter((topic) => toNumber(topic.progress) < 60)
      .map((topic) => ({
        name: topic.name,
        progress: topic.progress,
      })),

    totalProjects: projects.length,

    completedProjects: projects.filter(
      (project) => project.status === "completed"
    ).length,

    ongoingProjects: projects
      .filter(
        (project) => project.status === "in_progress"
      )
      .map((project) => ({
        title: project.title,
        progress: project.progress,
      })),

    totalApplications: applications.length,

    activeApplications: applications.filter(
      (application) =>
        ["applied", "assessment", "interview", "offer"]
          .includes(application.status)
    ).length,
  };
}

// SELECT RELEVANT CONTEXT

export function getRelevantContext(
  context,
  mode,
  settings
) {
  if (!context || !settings?.enabled) {
    return null;
  }

  const allowedCategories =
    modeContextMap[mode] || [];

  const selected = {};

  allowedCategories.forEach((category) => {
    if (settings[category] && context[category]) {
      selected[category] = context[category];
    }
  });

  return Object.keys(selected).length
    ? selected
    : null;
}
