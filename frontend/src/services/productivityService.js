import {
  getProductivityData as getAPIProductivityData,
  getProductivitySettings,
} from "./productivityApiService";

export async function getProductivityData() {
  const [data, settings] = await Promise.all([
    getAPIProductivityData(),
    getProductivitySettings(),
  ]);

  return {
    ...data,
    settings,
  };
}

export {
  // Tasks
  getTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  updateProductivityTaskStatus,

  // Study Sessions
  getStudySessions,
  createStudySession,
  updateStudySession,
  deleteStudySession,

  // Focus Timer
  createFocusSession,

  // Settings
  getProductivitySettings,
  updateStudyTargets,

  // Goals
  getGoals,
  getGoal,
  createGoal,
  updateGoal,
  updateGoalProgress,
  deleteGoal,

  // Reminders
  getReminders,
  getReminder,
  createReminder,
  updateReminder,
  deleteReminder,
  updateReminderStatus,
  snoozeReminder,
  getDueReminders,

  // Study Planner
  getStudyPlans,
  getStudyPlan,
  createStudyPlan,
  updateStudyPlanBlock,
  deleteStudyPlan,

  // Analytics
  getProductivityAnalytics,
  getProductivityInsights,
} from "./productivityApiService";