
import {
  getStudentDashboard,
} from "./dashboardApiService";

import {
  getAcademicPerformance,
  getSemesters,
  getAcademicData,
} from "./academicService";

import {
  getTasks,
  getStudySessions,
  updateProductivityTaskStatus,
} from "./productivityApiService";

import {
  getRecommendations,
} from "./aiApiService";

import {
  mapRecommendation,
} from "../utils/aiMappers";

import {
  mapDashboard,
  mapDashboardTimetable,
  mapDashboardExams,
  mapWeeklyStudyData,
  mapDashboardRecommendations,
} from "../utils/dashboardMappers";

const UPCOMING_DAYS = 30;

// ==========================================
// SAFE API REQUEST
// ==========================================

async function safeRequest(request) {
  try {
    return {
      success: true,
      value: await request(),
    };
  } catch (error) {
    return {
      success: false,
      value: null,
      error: error.message,
    };
  }
}

// ==========================================
// DASHBOARD TASK MAPPER
// ==========================================

function mapDashboardTask(task) {
  return {
    ...task,

    id: task.id ?? task.task_id,

    title: task.title,

    category: task.category ?? "General",

    priority: String(
      task.priority ?? "medium"
    ).toLowerCase(),

    completed: task.status
      ? task.status === "completed"
      : Boolean(task.completed),

    due:
      task.dueDate ??
      task.due_date ??
      task.due ??
      "No deadline",
  };
}

// ==========================================
// ACTIVE SEMESTER DATA
// ==========================================

async function getActiveSemesterData() {
  const semesters = await getSemesters();

  const activeSemester = semesters.find(
    (semester) => semester.status === "active"
  );

  if (!activeSemester) {
    return {
      activeSemester: null,
      academicData: null,
    };
  }

  const academicData = await getAcademicData(
    activeSemester.id
  );

  return {
    activeSemester,
    academicData,
  };
}

// ==========================================
// AI RECOMMENDATION DATA
// ==========================================

async function getDashboardRecommendationData() {
  const response = await getRecommendations();

  const items = Array.isArray(response)
    ? response
    : response?.items ??
      response?.recommendations ??
      response?.data;

  if (!Array.isArray(items)) {
    throw new Error(
      "Invalid recommendation response"
    );
  }

  return items.map((item) =>
    item.recommendation_id != null
      ? mapRecommendation(item)
      : item
  );
}

// ==========================================
// GET DASHBOARD DATA
// ==========================================

export async function getDashboardData() {
  const [
    response,
    performanceResult,
    tasksResult,
    semesterResult,
    studySessionsResult,
    recommendationsResult,
  ] = await Promise.all([
    getStudentDashboard(UPCOMING_DAYS),

    safeRequest(() => getAcademicPerformance()),

    safeRequest(() => getTasks()),

    safeRequest(() => getActiveSemesterData()),

    safeRequest(() => getStudySessions()),

    safeRequest(
      () => getDashboardRecommendationData()
    ),
  ]);

  const dashboard = mapDashboard(response);

  // ========================================
  // ACADEMIC PERFORMANCE
  // ========================================

  dashboard.statistics.cgpa.value =
    performanceResult.value?.cgpa ?? null;

  // ========================================
  // REAL PRODUCTIVITY TASKS
  // ========================================

  if (
    tasksResult.success &&
    Array.isArray(tasksResult.value)
  ) {
    dashboard.tasks = tasksResult.value.map(
      mapDashboardTask
    );

    const pendingTasks = dashboard.tasks.filter(
      (task) =>
        !task.completed &&
        task.status !== "cancelled"
    );

    dashboard.statistics.pendingTasks.highPriority =
      pendingTasks.filter(
        (task) => task.priority === "high"
      ).length;
  }

  // ========================================
  // ACTIVE SEMESTER INFORMATION
  // ========================================

  const activeSemester =
    semesterResult.value?.activeSemester ?? null;

  const academicData =
    semesterResult.value?.academicData ?? null;

  dashboard.activeSemester = activeSemester;

  if (activeSemester) {
    dashboard.student.semester =
      activeSemester.number;
  }

  // ========================================
  // TIMETABLE AND UPCOMING EXAMS
  // ========================================

  if (academicData) {
    const subjects = academicData.subjects ?? [];

    dashboard.timetable = mapDashboardTimetable(
      academicData.timetable ?? [],
      subjects
    );

    dashboard.upcomingExams = mapDashboardExams(
      academicData.exams ?? [],
      subjects,
      UPCOMING_DAYS
    );

    dashboard.statistics.upcomingExams = {
      count: dashboard.upcomingExams.length,

      nextExamInDays:
        dashboard.upcomingExams[0]
          ?.daysRemaining ?? null,
    };
  } else if (semesterResult.success) {
    dashboard.statistics.upcomingExams = {
      count: 0,
      nextExamInDays: null,
    };
  } else {
    dashboard.statistics.upcomingExams = {
      count: null,
      nextExamInDays: null,
    };
  }

  // ========================================
  // REAL WEEKLY STUDY ACTIVITY
  // ========================================

  const studySessionsAvailable =
    studySessionsResult.success &&
    Array.isArray(studySessionsResult.value);

  if (studySessionsAvailable) {
    dashboard.studyProgress.weeklyData =
      mapWeeklyStudyData(
        studySessionsResult.value
      );
  }

  // ========================================
  // REAL AI RECOMMENDATIONS
  // ========================================

  const recommendationsAvailable =
    recommendationsResult.success &&
    Array.isArray(recommendationsResult.value);

  if (recommendationsAvailable) {
    dashboard.aiInsights =
      mapDashboardRecommendations(
        recommendationsResult.value
      );
  }

  // ========================================
  // DATA AVAILABILITY
  // ========================================

  dashboard.availability = {
    performance: performanceResult.success,

    tasks:
      tasksResult.success &&
      Array.isArray(tasksResult.value),

    timetable: semesterResult.success,

    examDetails: semesterResult.success,

    dailyStudyBreakdown: studySessionsAvailable,

    aiInsights: recommendationsAvailable,
  };

  return dashboard;
}

// ==========================================
// UPDATE TASK STATUS
// ==========================================

export async function updateTaskStatus(
  taskId,
  completed
) {
  const task = await updateProductivityTaskStatus(
    taskId,
    completed ? "completed" : "pending"
  );

  return mapDashboardTask(task);
}
