import apiClient, { getApiError } from "./apiClient";

import {
  mapTask,
  mapTaskPayload,
  mapProductivityOverview,
  mapProductivitySettings,
  mapSettingsPayload,
  mapStudySession,
  mapStudySessionPayload,
  mapGoal,
  mapGoalPayload,
  mapReminder,
  mapReminderPayload,
  mapStudyPlan,
  mapStudyPlanPayload,
  mapStudyPlanItem,
} from "../utils/productivityMappers";

const BASE_URL = "/api/v1";


// ==========================================
// COMMON API REQUEST HANDLER
// ==========================================

async function request(method, path, data, params) {
  try {
    const response = await apiClient({
      method,
      url: `${BASE_URL}${path}`,
      data,
      params,
    });

    return response.data;

  } catch (error) {
    console.error("PRODUCTIVITY API ERROR", {
      method,
      path,
      status: error.response?.status,
      detail: error.response?.data?.detail,
    });

    throw new Error(getApiError(error));
  }
}


// ==========================================
// PRODUCTIVITY OVERVIEW
// ==========================================

export async function getProductivityData() {
  const data = await request(
    "GET",
    "/productivity/overview"
  );

  return mapProductivityOverview(data);
}


// ==========================================
// PRODUCTIVITY ANALYTICS
// ==========================================

export async function getProductivityAnalytics() {
  return request(
    "GET",
    "/productivity/analytics"
  );
}


// ==========================================
// PRODUCTIVITY INSIGHTS
// ==========================================

export async function getProductivityInsights() {
  return request(
    "GET",
    "/productivity/insights"
  );
}


// ==========================================
// GET ALL TASKS
// ==========================================

export async function getTasks() {
  const data = await request(
    "GET",
    "/tasks"
  );

  return data.map(mapTask);
}


// ==========================================
// GET SINGLE TASK
// ==========================================

export async function getTask(taskId) {
  const data = await request(
    "GET",
    `/tasks/${taskId}`
  );

  return mapTask(data);
}


// ==========================================
// CREATE TASK
// ==========================================

export async function createTask(payload) {
  const data = await request(
    "POST",
    "/tasks",
    mapTaskPayload(payload)
  );

  return mapTask(data);
}


// ==========================================
// UPDATE TASK
// ==========================================

export async function updateTask(taskId, payload) {
  const data = await request(
    "PATCH",
    `/tasks/${taskId}`,
    mapTaskPayload(payload)
  );

  return mapTask(data);
}


// ==========================================
// UPDATE TASK STATUS
// ==========================================

export async function updateProductivityTaskStatus(
  taskId,
  status
) {
  const data = await request(
    "PATCH",
    `/tasks/${taskId}/status`,
    { status }
  );

  return mapTask(data);
}


// ==========================================
// DELETE TASK
// ==========================================

export async function deleteTask(taskId) {
  await request(
    "DELETE",
    `/tasks/${taskId}`
  );

  return { success: true };
}
export async function getProductivitySettings() {
  const data = await request(
    "GET",
    "/productivity/settings"
  );

  return mapProductivitySettings(data);
}

export async function updateStudyTargets(payload) {
  const data = await request(
    "PATCH",
    "/productivity/settings",
    mapSettingsPayload(payload)
  );

  return mapProductivitySettings(data);
}
export async function getStudySessions() {
  const data = await request(
    "GET",
    "/study-sessions",
    undefined,
    { session_status: "completed" }
  );

  return data.map(mapStudySession);
}
export async function createStudySession(payload) {
  const data = await request(
    "POST",
    "/study-sessions",
    mapStudySessionPayload(payload)
  );

  return mapStudySession(data);
}

export async function updateStudySession(sessionId, payload) {
  const data = await request(
    "PATCH",
    `/study-sessions/${sessionId}`,
    mapStudySessionPayload(payload)
  );

  return mapStudySession(data);
}

export async function deleteStudySession(sessionId) {
  return request(
    "DELETE",
    `/study-sessions/${sessionId}`
  );
}
export async function createFocusSession(payload) {
  const sessionPayload = {
    ...mapStudySessionPayload(payload),

    session_type: "pomodoro",

    focus_session_id: payload.focusSessionId,
  };

  const data = await request(
    "POST",
    "/study-sessions",
    sessionPayload
  );

  return mapStudySession(data);
}
export async function getGoals() {
  const data = await request("GET", "/goals");

  return data.map(mapGoal);
}
export async function getGoal(goalId) {
  const data = await request(
    "GET",
    `/goals/${goalId}`
  );

  return mapGoal(data);
}
export async function createGoal(payload) {
  const data = await request(
    "POST",
    "/goals",
    mapGoalPayload(payload)
  );

  return mapGoal(data);
}
export async function updateGoal(goalId, payload) {
  const data = await request(
    "PATCH",
    `/goals/${goalId}`,
    mapGoalPayload(payload)
  );

  return mapGoal(data);
}
export async function updateGoalProgress(
  goalId,
  currentValue
) {
  const value = Number(currentValue);

  if (
    currentValue === "" ||
    currentValue == null ||
    !Number.isFinite(value) ||
    value < 0
  ) {
    throw new Error("Invalid goal progress");
  }

  const data = await request(
    "PATCH",
    `/goals/${goalId}`,
    {
      current_value: value,
    }
  );

  return mapGoal(data);
}
export async function deleteGoal(goalId) {
  await request(
    "DELETE",
    `/goals/${goalId}`
  );

  return { success: true };
}
export async function getReminders() {
  const data = await request(
    "GET",
    "/reminders"
  );

  return data.map(mapReminder);
}
export async function getReminder(reminderId) {
  const data = await request(
    "GET",
    `/reminders/${reminderId}`
  );

  return mapReminder(data);
}
export async function createReminder(payload) {
  const data = await request(
    "POST",
    "/reminders",
    {
      ...mapReminderPayload(payload),
      notification_type: "in_app",
    }
  );

  return mapReminder(data);
}
export async function updateReminder(
  reminderId,
  payload
) {
  const data = await request(
    "PATCH",
    `/reminders/${reminderId}`,
    mapReminderPayload(payload)
  );

  return mapReminder(data);
}
export async function updateReminderStatus(
  reminderId,
  status
) {
  const data = await request(
    "PATCH",
    `/reminders/${reminderId}/status`,
    { status }
  );

  return mapReminder(data);
}
export async function snoozeReminder(
  reminderId,
  minutes
) {
  const duration = Number(minutes);

  if (
    !Number.isInteger(duration) ||
    duration < 1 ||
    duration > 1440
  ) {
    throw new Error("Invalid snooze duration");
  }

  const data = await request(
    "POST",
    `/reminders/${reminderId}/snooze`,
    {
      minutes: duration,
    }
  );

  return mapReminder(data);
}
export async function deleteReminder(reminderId) {
  await request(
    "DELETE",
    `/reminders/${reminderId}`
  );

  return { success: true };
}
export async function getDueReminders() {
  const data = await request(
    "GET",
    "/reminders/due"
  );

  return data.map(mapReminder);
}
export async function getStudyPlans() {
  const data = await request(
    "GET",
    "/study-plans"
  );

  return data.map(mapStudyPlan);
}
export async function getStudyPlan(planId) {
  const data = await request(
    "GET",
    `/study-plans/${planId}`
  );

  return mapStudyPlan(data);
}
export async function createStudyPlan(payload) {
  const data = await request(
    "POST",
    "/study-plans",
    mapStudyPlanPayload(payload)
  );

  return mapStudyPlan(data);
}
export async function updateStudyPlanBlock(
  planId,
  blockId,
  completed
) {
  const data = await request(
    "PATCH",
    `/study-plans/items/${blockId}/status`,
    {
      status: completed
        ? "completed"
        : "pending",
    }
  );

  return mapStudyPlanItem(data);
}
export async function deleteStudyPlan(planId) {
  await request(
    "DELETE",
    `/study-plans/${planId}`
  );

  return { success: true };
}