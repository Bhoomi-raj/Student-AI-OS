import {
  reminderCategories,
  reminderPriorities,
  snoozeOptions,
} from "../constants/reminderOptions";

import {
  isValidReminderTime,
  getLocalTime,
  getReminderDateTime,
} from "../utils/reminderUtils";

import {
  goalCategories,
  goalPeriods,
} from "../constants/goalOptions";

import {
  getGoalStatus,
} from "../utils/goalUtils";
import {
  sessionCategories,
} from "../constants/sessionOptions";
import {
  productivityData,
} from "../data/mock/productivity";

import {
  taskCategories,
  taskPriorities,
  taskStatuses,
} from "../constants/taskOptions";

import {
  getLocalDate,
  isValidDate,
} from "../utils/attendanceUtils";

let mockDatabase = structuredClone(productivityData);
mockDatabase.goals ??= [];
mockDatabase.studyPlans ??= [];

let nextStudyPlanId =
  Math.max(
    0,
    ...mockDatabase.studyPlans.map(
      (plan) => plan.id
    )
  ) + 1;
let nextGoalId =
  Math.max(
    0,
    ...mockDatabase.goals.map((goal) => goal.id)
  ) + 1;

let nextTaskId =
  Math.max(
    0,
    ...mockDatabase.tasks.map((task) => task.id)
  ) + 1;

function delay(ms = 300) {
  return new Promise(
    (resolve) => setTimeout(resolve, ms)
  );
}
let nextStudySessionId =
  Math.max(
    0,
    ...mockDatabase.studySessions.map(
      (session) => session.id
    )
  ) + 1;
function validateTask(payload) {
  if (!payload.title?.trim()) {
    throw new Error("Task title is required");
  }

  if (payload.title.trim().length > 150) {
    throw new Error(
      "Title cannot exceed 150 characters"
    );
  }

  if (!taskCategories.some(
    (item) => item.value === payload.category
  )) {
    throw new Error("Invalid task category");
  }

  if (!taskPriorities.some(
    (item) => item.value === payload.priority
  )) {
    throw new Error("Invalid task priority");
  }

  if (!taskStatuses.some(
    (item) => item.value === payload.status
  )) {
    throw new Error("Invalid task status");
  }

  if (
    payload.dueDate &&
    !isValidDate(payload.dueDate)
  ) {
    throw new Error("Invalid due date");
  }

  const minutes = Number(
    payload.estimatedMinutes
  );

  if (
    !Number.isInteger(minutes) ||
    minutes < 1 ||
    minutes > 6000
  ) {
    throw new Error(
      "Estimated duration must be between 1 and 6000 minutes"
    );
  }
}

function normalizeTask(payload) {
  return {
    title: payload.title.trim(),
    description: payload.description?.trim() || "",
    category: payload.category,
    priority: payload.priority,
    status: payload.status,
    dueDate: payload.dueDate || null,
    estimatedMinutes: Number(
      payload.estimatedMinutes
    ),
  };
}

export async function getProductivityData() {
  await delay();

  return structuredClone({
    ...mockDatabase,

    goals: mockDatabase.goals.map(
      synchronizeGoalStatus
    ),
  });
}

export async function getTasks() {
  await delay();

  return structuredClone(mockDatabase.tasks);
}

export async function createTask(payload) {
  await delay();

  validateTask(payload);

  const task = {
    id: nextTaskId++,

    ...normalizeTask(payload),

    createdAt: getLocalDate(),

    completedAt:
      payload.status === "completed"
        ? new Date().toISOString()
        : null,
  };

  mockDatabase.tasks.push(task);

  return structuredClone(task);
}

export async function updateTask(taskId, payload) {
  await delay();

  const index = mockDatabase.tasks.findIndex(
    (task) => task.id === taskId
  );

  if (index === -1) {
    throw new Error("Task not found");
  }

  const existingTask = mockDatabase.tasks[index];

  const merged = {
    ...existingTask,
    ...payload,
  };

  validateTask(merged);

  const updatedTask = {
    ...existingTask,

    ...normalizeTask(merged),

    completedAt:
      merged.status === "completed"
        ? existingTask.completedAt ||
          new Date().toISOString()
        : null,
  };

  mockDatabase.tasks[index] = updatedTask;

  return structuredClone(updatedTask);
}

export async function deleteTask(taskId) {
  await delay();

  const index = mockDatabase.tasks.findIndex(
    (task) => task.id === taskId
  );

  if (index === -1) {
    throw new Error("Task not found");
  }

  mockDatabase.tasks.splice(index, 1);

  return { success: true };
}

export async function updateProductivityTaskStatus(
  taskId,
  status
) {
  return updateTask(taskId, { status });
}
export async function createFocusSession(payload) {
  await delay();

  const minutes = Number(payload.durationMinutes);

  if (
    !Number.isInteger(minutes) ||
    minutes < 1 ||
    minutes > 120
  ) {
    throw new Error("Invalid focus duration");
  }

  if (!payload.focusSessionId) {
    throw new Error("Focus session ID is required");
  }

  const existingSession =
    mockDatabase.studySessions.find(
      (session) =>
        session.focusSessionId === payload.focusSessionId
    );

  if (existingSession) {
    return structuredClone(existingSession);
  }
validateDailyStudyTime({
  date: payload.date || getLocalDate(),
  durationMinutes: minutes,
});
  const session = {
    id: nextStudySessionId++,

    focusSessionId: payload.focusSessionId,

    title: payload.title || "Focus Session",

    taskId: payload.taskId ?? null,

    category: payload.category || "other",

    date: payload.date || getLocalDate(),

    durationMinutes: minutes,

    source: "pomodoro",

    completedAt: new Date().toISOString(),
  };

  mockDatabase.studySessions.push(session);

  return structuredClone(session);
}

export async function getStudySessions() {
  await delay();

  return structuredClone(
    mockDatabase.studySessions
  );
}

function validateManualSession(payload) {
  if (!payload.title?.trim()) {
    throw new Error("Session title is required");
  }

  if (payload.title.trim().length > 150) {
    throw new Error("Session title is too long");
  }

  if (
    !isValidDate(payload.date) ||
    payload.date > getLocalDate()
  ) {
    throw new Error(
      "Enter a valid date that is not in the future"
    );
  }

  if (!sessionCategories.some(
    (item) => item.value === payload.category
  )) {
    throw new Error("Invalid study category");
  }

  const minutes = Number(
    payload.durationMinutes
  );

  if (
    !Number.isInteger(minutes) ||
    minutes < 1 ||
    minutes > 1440
  ) {
    throw new Error(
      "Study duration must be between 1 and 1440 minutes"
    );
  }

  if (
    payload.taskId != null &&
    !mockDatabase.tasks.some(
      (task) => task.id === Number(payload.taskId)
    )
  ) {
    throw new Error("Linked task not found");
  }
}

function normalizeManualSession(payload) {
  return {
    title: payload.title.trim(),

    category: payload.category,

    date: payload.date,

    durationMinutes: Number(
      payload.durationMinutes
    ),

    taskId:
      payload.taskId == null
        ? null
        : Number(payload.taskId),

    notes: payload.notes?.trim() || "",
  };
}

function validateDailyStudyTime(
  payload,
  excludedId = null
) {
  const existingMinutes =
    mockDatabase.studySessions
      .filter(
        (session) =>
          session.date === payload.date &&
          session.id !== excludedId
      )
      .reduce(
        (sum, session) =>
          sum + session.durationMinutes,
        0
      );

  if (
    existingMinutes +
      Number(payload.durationMinutes) > 1440
  ) {
    throw new Error(
      "Total study time cannot exceed 24 hours in one day"
    );
  }
}

export async function createStudySession(payload) {
  await delay();

  validateManualSession(payload);
  validateDailyStudyTime(payload);

  const session = {
    id: nextStudySessionId++,

    ...normalizeManualSession(payload),

    source: "manual",

    createdAt: new Date().toISOString(),
  };

  mockDatabase.studySessions.push(session);

  return structuredClone(session);
}

export async function updateStudySession(
  sessionId,
  payload
) {
  await delay();

  const index =
    mockDatabase.studySessions.findIndex(
      (session) => session.id === sessionId
    );

  if (index === -1) {
    throw new Error("Study session not found");
  }

  const existing =
    mockDatabase.studySessions[index];

  if (existing.source !== "manual") {
    throw new Error(
      "Pomodoro sessions cannot be edited"
    );
  }

  const merged = {
    ...existing,
    ...payload,
  };

  validateManualSession(merged);

  validateDailyStudyTime(
    merged,
    sessionId
  );

  const updated = {
    ...existing,

    ...normalizeManualSession(merged),

    updatedAt: new Date().toISOString(),
  };

  mockDatabase.studySessions[index] = updated;

  return structuredClone(updated);
}

export async function deleteStudySession(
  sessionId
) {
  await delay();

  const index =
    mockDatabase.studySessions.findIndex(
      (session) => session.id === sessionId
    );

  if (index === -1) {
    throw new Error("Study session not found");
  }

  if (
    mockDatabase.studySessions[index].source
      !== "manual"
  ) {
    throw new Error(
      "Pomodoro sessions cannot be deleted"
    );
  }

  mockDatabase.studySessions.splice(index, 1);

  return { success: true };
}

export async function updateStudyTargets(payload) {
  await delay();

  const daily = Number(
    payload.dailyStudyGoal
  );

  const weekly = Number(
    payload.weeklyStudyGoal
  );

  if (
    !Number.isInteger(daily) ||
    daily < 1 ||
    daily > 1440
  ) {
    throw new Error("Invalid daily study target");
  }

  if (
    !Number.isInteger(weekly) ||
    weekly < 1 ||
    weekly > 10080
  ) {
    throw new Error("Invalid weekly study target");
  }

  mockDatabase.settings = {
    ...mockDatabase.settings,

    dailyStudyGoal: daily,

    weeklyStudyGoal: weekly,
  };

  return structuredClone(
    mockDatabase.settings
  );
}

/* ========================================
   GOAL MANAGEMENT
======================================== */

function validateGoalData(payload) {
  if (!payload.title?.trim()) {
    throw new Error("Goal title is required");
  }

  if (payload.title.trim().length > 150) {
    throw new Error("Goal title is too long");
  }

  if (
    !goalCategories.some(
      (item) => item.value === payload.category
    )
  ) {
    throw new Error("Invalid goal category");
  }

  if (
    !goalPeriods.some(
      (item) => item.value === payload.period
    )
  ) {
    throw new Error("Invalid goal period");
  }

  const target = Number(payload.targetValue);
  const current = Number(payload.currentValue);

  if (!Number.isFinite(target) || target <= 0) {
    throw new Error(
      "Target must be greater than zero"
    );
  }

  if (
    !Number.isFinite(current) ||
    current < 0 ||
    current > target
  ) {
    throw new Error(
      "Progress must be between zero and the target"
    );
  }

  if (!payload.unit?.trim()) {
    throw new Error(
      "Measurement unit is required"
    );
  }

  if (
    !isValidDate(payload.startDate) ||
    !isValidDate(payload.deadline)
  ) {
    throw new Error("Enter valid goal dates");
  }

  if (payload.deadline < payload.startDate) {
    throw new Error(
      "Deadline cannot be before the start date"
    );
  }
}

function normalizeGoalData(payload) {
  return {
    title: payload.title.trim(),
    description: payload.description?.trim() || "",
    category: payload.category,
    period: payload.period,
    targetValue: Number(payload.targetValue),
    currentValue: Number(payload.currentValue),
    unit: payload.unit.trim(),
    startDate: payload.startDate,
    deadline: payload.deadline,
  };
}

function synchronizeGoalStatus(goal) {
  const status = getGoalStatus(goal);

  return {
    ...goal,
    status,

    completedAt:
      status === "completed"
        ? goal.completedAt ||
          new Date().toISOString()
        : null,
  };
}

export async function getGoals() {
  await delay();

  return structuredClone(
    mockDatabase.goals.map(synchronizeGoalStatus)
  );
}

export async function createGoal(payload) {
  await delay();

  validateGoalData(payload);

  const goal = synchronizeGoalStatus({
    id: nextGoalId++,

    ...normalizeGoalData(payload),

    completedAt: null,

    createdAt: new Date().toISOString(),
  });

  mockDatabase.goals.push(goal);

  return structuredClone(goal);
}

export async function updateGoal(goalId, payload) {
  await delay();

  const index = mockDatabase.goals.findIndex(
    (goal) => goal.id === goalId
  );

  if (index === -1) {
    throw new Error("Goal not found");
  }

  const existing = mockDatabase.goals[index];

  const merged = {
    ...existing,
    ...payload,
  };

  validateGoalData(merged);

  const updated = synchronizeGoalStatus({
    ...existing,

    ...normalizeGoalData(merged),

    updatedAt: new Date().toISOString(),
  });

  mockDatabase.goals[index] = updated;

  return structuredClone(updated);
}

export async function updateGoalProgress(
  goalId,
  currentValue
) {
  await delay();

  const index = mockDatabase.goals.findIndex(
    (goal) => goal.id === goalId
  );

  if (index === -1) {
    throw new Error("Goal not found");
  }

  const goal = mockDatabase.goals[index];

  const progress = Number(currentValue);

  if (
    currentValue === "" ||
    currentValue == null ||
    !Number.isFinite(progress) ||
    progress < 0 ||
    progress > goal.targetValue
  ) {
    throw new Error(
      `Progress must be between 0 and ${goal.targetValue}`
    );
  }

  const updated = synchronizeGoalStatus({
    ...goal,

    currentValue: progress,

    updatedAt: new Date().toISOString(),
  });

  mockDatabase.goals[index] = updated;

  return structuredClone(updated);
}

export async function deleteGoal(goalId) {
  await delay();

  const index = mockDatabase.goals.findIndex(
    (goal) => goal.id === goalId
  );

  if (index === -1) {
    throw new Error("Goal not found");
  }

  mockDatabase.goals.splice(index, 1);

  return { success: true };
}

/* ========================================
   REMINDER MANAGEMENT
======================================== */

function validateReminder(payload) {
  if (!payload.title?.trim()) {
    throw new Error("Reminder title is required");
  }

  if (payload.title.trim().length > 150) {
    throw new Error("Reminder title is too long");
  }

  if (
    !reminderCategories.some(
      (item) => item.value === payload.category
    )
  ) {
    throw new Error("Invalid reminder category");
  }

  if (
    !reminderPriorities.some(
      (item) => item.value === payload.priority
    )
  ) {
    throw new Error("Invalid reminder priority");
  }

  if (!isValidDate(payload.date)) {
    throw new Error("Invalid reminder date");
  }

  if (!isValidReminderTime(payload.time)) {
    throw new Error("Invalid reminder time");
  }
}

function normalizeReminder(payload) {
  return {
    title: payload.title.trim(),
    description: payload.description?.trim() || "",
    category: payload.category,
    priority: payload.priority,
    date: payload.date,
    time: payload.time,
  };
}

function findReminderIndex(reminderId) {
  const index = mockDatabase.reminders.findIndex(
    (reminder) => reminder.id === reminderId
  );

  if (index === -1) {
    throw new Error("Reminder not found");
  }

  return index;
}

export async function getReminders() {
  await delay();

  return structuredClone(mockDatabase.reminders);
}

export async function createReminder(payload) {
  await delay();

  validateReminder(payload);

  if (getReminderDateTime(payload) <= new Date()) {
    throw new Error(
      "Schedule the reminder for a future time"
    );
  }

  const reminder = {
    id: nextReminderId++,
    ...normalizeReminder(payload),
    status: "pending",
    snoozeCount: 0,
    completedAt: null,
    createdAt: new Date().toISOString(),
  };

  mockDatabase.reminders.push(reminder);

  return structuredClone(reminder);
}

export async function updateReminder(
  reminderId,
  payload
) {
  await delay();

  const index = findReminderIndex(reminderId);
  const existing = mockDatabase.reminders[index];

  const merged = {
    ...existing,
    ...payload,
  };

  validateReminder(merged);

  const scheduleChanged =
    merged.date !== existing.date ||
    merged.time !== existing.time;

  if (
    scheduleChanged &&
    getReminderDateTime(merged) <= new Date()
  ) {
    throw new Error(
      "Choose a future reminder time"
    );
  }

  const updated = {
    ...existing,
    ...normalizeReminder(merged),
    updatedAt: new Date().toISOString(),
  };

  mockDatabase.reminders[index] = updated;

  return structuredClone(updated);
}

export async function deleteReminder(reminderId) {
  await delay();

  const index = findReminderIndex(reminderId);

  mockDatabase.reminders.splice(index, 1);

  return { success: true };
}

export async function updateReminderStatus(
  reminderId,
  status
) {
  await delay();

  if (!["pending", "completed"].includes(status)) {
    throw new Error("Invalid reminder status");
  }

  const index = findReminderIndex(reminderId);
  const existing = mockDatabase.reminders[index];

  const updated = {
    ...existing,
    status,
    completedAt:
      status === "completed"
        ? existing.completedAt ||
          new Date().toISOString()
        : null,
    updatedAt: new Date().toISOString(),
  };

  mockDatabase.reminders[index] = updated;

  return structuredClone(updated);
}

export async function snoozeReminder(
  reminderId,
  minutes
) {
  await delay();

  const duration = Number(minutes);

  if (
    !snoozeOptions.some(
      (option) => option.value === duration
    )
  ) {
    throw new Error("Invalid snooze duration");
  }

  const index = findReminderIndex(reminderId);
  const existing = mockDatabase.reminders[index];

  if (existing.status === "completed") {
    throw new Error(
      "Completed reminders cannot be snoozed"
    );
  }

  const scheduled = getReminderDateTime(existing);

  const baseTime = Math.max(
    Date.now(),
    scheduled.getTime()
  );

  const nextTime = new Date(
    Math.ceil(
      (baseTime + duration * 60000) / 60000
    ) * 60000
  );

  const updated = {
    ...existing,
    date: getLocalDate(nextTime),
    time: getLocalTime(nextTime),
    status: "pending",
    snoozeCount: (existing.snoozeCount || 0) + 1,
    snoozedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  mockDatabase.reminders[index] = updated;

  return structuredClone(updated);
}

/* ========================================
   INTELLIGENT STUDY PLANNER
======================================== */

export async function getStudyPlans() {
  await delay();

  return structuredClone(
    mockDatabase.studyPlans
  );
}

export async function createStudyPlan(payload) {
  await delay();

  if (!isValidDate(payload.date)) {
    throw new Error("Invalid plan date");
  }

  if (
    !Array.isArray(payload.blocks) ||
    !payload.blocks.some(
      (block) => block.type === "study"
    )
  ) {
    throw new Error(
      "Generate at least one study block"
    );
  }

  const duplicate = mockDatabase.studyPlans.some(
    (plan) => plan.date === payload.date
  );

  if (duplicate) {
    throw new Error(
      "A plan already exists for this date. Delete it before saving another."
    );
  }

  const plan = {
    id: nextStudyPlanId++,
    date: payload.date,
    settings: structuredClone(payload.settings),
    availableMinutes: payload.availableMinutes,
    blocks: structuredClone(payload.blocks),
    unscheduled: structuredClone(
      payload.unscheduled || []
    ),
    status: "active",
    createdAt: new Date().toISOString(),
    completedAt: null,
  };

  mockDatabase.studyPlans.push(plan);

  return structuredClone(plan);
}

export async function updateStudyPlanBlock(
  planId,
  blockId,
  completed
) {
  await delay();

  if (typeof completed !== "boolean") {
    throw new Error("Invalid completion value");
  }

  const plan = mockDatabase.studyPlans.find(
    (item) => item.id === planId
  );

  if (!plan) {
    throw new Error("Study plan not found");
  }

  const block = plan.blocks.find(
    (item) => item.id === blockId
  );

  if (!block || block.type !== "study") {
    throw new Error("Study block not found");
  }

  block.completed = completed;

  block.completedAt = completed
    ? block.completedAt || new Date().toISOString()
    : null;

  const allCompleted = plan.blocks
    .filter((item) => item.type === "study")
    .every((item) => item.completed);

  plan.status = allCompleted
    ? "completed"
    : "active";

  plan.completedAt = allCompleted
    ? plan.completedAt || new Date().toISOString()
    : null;

  plan.updatedAt = new Date().toISOString();

  return structuredClone(plan);
}

export async function deleteStudyPlan(planId) {
  await delay();

  const index = mockDatabase.studyPlans.findIndex(
    (plan) => plan.id === planId
  );

  if (index === -1) {
    throw new Error("Study plan not found");
  }

  mockDatabase.studyPlans.splice(index, 1);

  return { success: true };
}
    